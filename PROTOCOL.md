# NovaLink Protocol v1 (trusted LAN)

All communication between the macOS host (`NovaLink`) and Windows companion (`NovaLinkWin`) runs over a private LAN.

## Ports
- **UDP `47892`**: LAN auto-discovery beacons (`DESKBRIDGE_DISCOVER_V1` / `DESKBRIDGE_HELLO_V1`).
- **TCP `47890`**: Low-latency control, heartbeat, KVM input (mouse/keyboard), and clipboard sync (`TCP_NODELAY` enabled).
- **TCP `47891`**: High-throughput raw file transfer stream (Mac sender reads up to 512 KiB per chunk).
- **TCP 47893** carries two optional, independent, full-duplex media sockets.

## Control Frame Format (TCP `47890`)
Every message is length-prefixed in big-endian:
```
[4 bytes: uint32 payload_length][1 byte: uint8 msg_type][N bytes: payload]
```

### Message Types
| Code | Name | Direction | Payload |
| :--- | :--- | :--- | :--- |
| `0x01` | `HELLO` | Both | UTF-8 JSON `{ "role": "mac"\|"win", "host": "...", "version": "1.8.0" }` |
| `0x02` | `PING` | Both | Opaque 8-byte nonce (local monotonic nanoseconds, big-endian) |
| `0x03` | `PONG` | Both | The unchanged eight bytes from PING |
| `0x04` | `STATE_SYNC` | Mac → Win | UTF-8 JSON `{ "mode": "win"\|"mac", "lidOpen": bool, "focus": "win"\|"mac", "kvmEnabled": bool, "displayStatus": string, "externalLeft": bool, "macMouse": string }` |
| `0x05` | `FOCUS_CHANGE` | Both | UTF-8 JSON `{ "focus": "win"\|"mac", "entryY": 0.0..1.0 }` |
| `0x06` | `SHUTDOWN` | Win → Mac | Empty or JSON `{ "reason": "shutdown"\|"reboot"\|"sleep" }` — triggers immediate Mac HDMI auto-fallback |
| `0x07` | `APP_EXIT` | Win → Mac | Manual tray shutdown, release input without automatic display takeover |
| `0x08` | `SWITCH_MODE_REQ` | Win → Mac | UTF-8 `win` or `mac` |
| `0x09` | `LAYOUT_REQUEST` | Win → Mac | One byte, 1 places the external display on the left, 0 on the right. Mac echoes the result in STATE_SYNC. |
| `0x0A` | `MOUSE_STATUS` | Win → Mac | UTF-8 transport summary sent on connect and when the OS reports changes. No serial numbers. |
| `0x0B` | `KEY_MAP_REQUEST` | Win → Mac | Four bytes, a permutation of 0..3. Mac echoes the effective mapping as keyMap in STATE_SYNC. |
| `0x10` | `MOUSE_MOVE_REL` | Both | 8 bytes: `int32 dx`, `int32 dy` (big-endian) |
| `0x11` | `MOUSE_BUTTON` | Both | 2 bytes: `uint8 button` (0=left, 1=right, 2=middle), `uint8 isDown` (0/1) |
| `0x12` | `MOUSE_SCROLL` | Both | 8 bytes: `int32 dx`, `int32 dy` (big-endian) |
| `0x13` | `KEY_EVENT` | Both | 4 bytes: `uint16 hidUsage` (USB HID Usage Page 0x07), `uint8 isDown` (0/1), `uint8 modifiers` |
| `0x20` | `CLIPBOARD_TEXT` | Both | UTF-8 string bytes |
| `0x21` | `CLIPBOARD_PNG` | Both | Raw PNG image bytes |
| `0x22` | `FILE_OFFER` | Mac → Win | 16 random bytes for a single file on the current session. Only when Windows HELLO advertises `filePull: true`. |
| `0x30` | `DDC_REQUEST` | Mac → Win | VCP 0x60, input value (1 byte each), then uint64 big-endian request ID for peers ≥ 1.5.0. Legacy requests use only the first two bytes. |
| `0x31` | `DDC_REPORT` | Win → Mac | JSON with requestID, written, success, beforeVCP, afterVCP, appliedVCP (target), message. An unreadable VCP is -1. |
| `0x40` | MEDIA_OFFER | Mac → Win | 16-byte control session ticket followed by a one-byte permission mask. |

A successful report requires a matching readback. For HDMI values ≥ 17, Windows samples again after 1.1 seconds to detect fallback. The Mac separately verifies the active, non-mirrored desktop and its position. A written but unreadable input is marked unconfirmed. The coordinator discards stale reports. The Windows client only accepts shared input when Windows owns focus, KVM is enabled and the peer is connected. The Mac applies the same rules for Mac focus. Control and mouse messages share FIFO ordering.

## File Transfer Protocol (TCP `47891`)
1. Windows connects to TCP `47891` on its Mac control peer for either direction. For a Mac upload, Windows receives FILE_OFFER and writes four zero bytes followed by the 16-byte ticket. The Mac checks the control session, IP and pending ticket before streaming the selected file. The ticket expires after 12 seconds or on control disconnect and is consumed once. Normal Windows uploads start at step 2. With a legacy Windows peer lacking filePull, Mac still opens the connection to Windows instead.
2. Sender writes `[4 bytes uint32 header_len][UTF-8 JSON header]`:
   ```json
   { "fileName": "example.zip", "fileSize": 123456789 }
   ```
3. Sender streams exact `fileSize` raw bytes.
4. Receiver saves to `~/Desktop/<fileName>` (Mac) or `<Windows Desktop>\<fileName>` (Win) and responds with 1 byte `0x06` (ACK).

Version 1.8.0 limits incoming desktop files to the IP of the connected control peer. This does not authenticate the peer. Use a trusted LAN only. A sender must receive ACK and account for the full byte count before indicating success.

## Modifier mapping (since 1.7.0)

KEY_EVENT carries Windows HID positions in both directions. Bits 0 to 3 represent Ctrl, Shift, Alt, Win after the transition. Mac maps those positions to Control, Shift, Option, Command using [0,1,3,2] by default and applies the inverse on return. Both sides retain left and right positions. Windows stores offline requests until acknowledged. macOS owns the active mapping.

## Timing

Each side independently echoes PING without interpreting remote time. RTT comes only from an echoed local timestamp. Samples older than the last accepted echo and future timestamps are ignored. Since 1.9.0, production probes run every 100 ms (120-sample rolling window = recent 12 s) to keep USB/EEE Ethernet links warm, Windows disables Delayed ACK via `SIO_TCP_SET_ACK_FREQUENCY`, both sides mark the control channel with Expedited Forwarding (`0xB8` / `.interactiveVoice`), and discovery V2 (`DESKBRIDGE_DISCOVER_V2` / `DESKBRIDGE_HELLO_V2:<ctrl>:<file>:<wired>`) prefers wired Ethernet over Wi-Fi. P95 uses the nearest rank. These are TCP control-path measurements, excluding capture, input injection, decode, rendering and audio buffers.

## Media in 1.8.0–1.9.4

Mac sends MEDIA_OFFER after HELLO and permission changes. The ticket is scoped to that control session. Flags 1 and 2 allow a viewer and an audio sender respectively. Both start disabled. Windows opens a separate socket per requested stream on the IP of its actual control peer. The first 17 bytes contain the ticket and exactly one stream kind (1 or 2). Mac checks the current ticket, source IP and permission, then echoes the kind byte on success. Closing the control session cancels sockets and revokes grants. This mechanism does not provide network authentication or confidentiality.

Since 1.9.0, `STREAM_QUALITY` (`0x41`, Win → Mac, 1 byte `0..3`) selects projection quality (`0` = Smooth 1280/30fps/Q0.58, `1` = Balanced 1440/30fps/Q0.72, `2` = HD 1920/45fps/Q0.82, `3` = Ultra 2560/60fps/Q0.90). Mac owns the active preset, persists it locally, updates `SCStream` live, and echoes `streamQuality` in `STATE_SYNC`. Windows accepts frames up to `2560×1600`.

Since 1.9.0, Mac only sends `CLIPBOARD_PNG` (`0x21`) when the peer advertises `clipboardPNG: true` in `HELLO`, preventing multi-MB head-of-line blocking on TCP `47890`.

Since 1.9.4, traffic and thread priorities are explicitly split:
* **High priority**: Control / KVM (TCP `47890`) and Win→Mac audio (TCP `47893` kind `2`) use DSCP EF (`IP_TOS=0xB8`, macOS `.interactiveVoice`), `SIO_TCP_SET_ACK_FREQUENCY=1` on Windows, macOS `.userInteractive` `audioQueue`, and Windows `THREAD_PRIORITY_HIGHEST` on the input hook and WASAPI loopback threads.
* **Low priority**: Screen projection (TCP `47893` kind `1`) and file transfer (TCP `47891`) use macOS `.background` service class / `.utility` capture-encode queue and Windows DSCP CS1 (`IP_TOS=0x20`, 64 KB buffer, delayed ACK kept) plus `THREAD_PRIORITY_BELOW_NORMAL` on the video receiver thread.
* **Wired link detection**: macOS classifies active IPv4 interfaces via `SCNetworkInterfaceCopyAll` + `getifaddrs` (Ethernet vs Wi-Fi) so `DESKBRIDGE_HELLO_V2` accurately flags wired endpoints and the UI explicitly prompts wired connection when both Ethernet and Wi-Fi are active.

All media frames start with a 32-bit big-endian payload length. Zero means keepalive.

* Video, Mac to Windows. Each nonempty payload is an independent JPEG up to 8 MiB. Windows replies with byte 0x06 after accepting each image and each keepalive. While waiting, Mac retains only the newest complete frame. The receiver checks image dimensions before decoding.
* Audio, Windows to Mac. A 32-bit big-endian native sample rate precedes interleaved signed little-endian 16-bit stereo samples. Accept 8 to 192 kHz, at most 65536 payload bytes, up to 100 ms per packet. Mono is duplicated, surround uses the front pair. WASAPI loopback captures the default render endpoint. Mac uses its current playback device.
