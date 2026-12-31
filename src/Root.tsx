import { Composition, Still } from "remotion";
import { LongCover, LongOpenerPreview, LongThumbnail, OPENER_FRAMES, SAMPLE } from "./long/opener";
import { OPENER, UPLOAD_CALL_FRAMES, UploadCallLong } from "./long/upload/UploadCallLong";
import { FPS as SHORT_FPS, shortDuration, StepShort } from "./shorts/StepShort";
import { autoBookkeeping } from "./shorts/episodes/auto-bookkeeping";
import { HTTPS_LOCK_FRAMES, HttpsLockShort } from "./shorts/https-lock/HttpsLockShort";
import { DNS_FRAMES, DnsShort } from "./shorts/dns/DnsShort";
import { PORT_FRAMES, PortShort } from "./shorts/port/PortShort";
import { TCP_FRAMES, TcpShort } from "./shorts/tcp/TcpShort";
import { ACK_FRAMES, AckShort } from "./shorts/ack/AckShort";
import { WINDOW_FRAMES, WindowShort } from "./shorts/window/WindowShort";
import { CONGESTION_FRAMES, CongestionShort } from "./shorts/congestion/CongestionShort";
import { ORDER_FRAMES, OrderShort } from "./shorts/order/OrderShort";
import { UDP_FRAMES, UdpShort } from "./shorts/udp/UdpShort";
import { FEC_FRAMES, FecShort } from "./shorts/fec/FecShort";
import { FREEZE_FRAMES, FreezeShort } from "./shorts/freeze/FreezeShort";
import { MIGRATE_FRAMES, MigrateShort } from "./shorts/migrate/MigrateShort";
import { QUEUE_FRAMES, QueueShort } from "./shorts/queue/QueueShort";

// Episode data holds React components (the phone screens), which can't go
// through Composition props, so each episode gets a tiny wrapper.
const AutoBookkeepingShort: React.FC = () => (
  <StepShort episode={autoBookkeeping} />
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* The long films' opener and cover, with sample words. */}
      <Composition id="LongOpener" component={LongOpenerPreview} defaultProps={SAMPLE} durationInFrames={OPENER_FRAMES} fps={30} width={1920} height={1080} />
      <Still id="LongCover" component={LongCover} defaultProps={SAMPLE} width={1920} height={1080} />
      <Still id="LongThumbnail" component={LongThumbnail} defaultProps={SAMPLE} width={1920} height={1080} />
      {/* Landscape film: somebody uploads, why does my video call freeze? (queueing) */}
      <Composition id="UploadCallLong" component={UploadCallLong} durationInFrames={UPLOAD_CALL_FRAMES} fps={30} width={1920} height={1080} />
      <Still id="UploadCallLongThumbnail" component={LongThumbnail} defaultProps={OPENER} width={1920} height={1080} />
      {/* Step-by-step Short template; one Composition per episode. */}
      <Composition
        id="AutoBookkeepingShort"
        component={AutoBookkeepingShort}
        durationInFrames={shortDuration(autoBookkeeping)}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short: why does https have a lock? */}
      <Composition
        id="HttpsLockShort"
        component={HttpsLockShort}
        durationInFrames={HTTPS_LOCK_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #02: how does the computer find a website? (DNS) */}
      <Composition
        id="DnsShort"
        component={DnsShort}
        durationInFrames={DNS_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #03: what is the :3000 after a URL? (ports, localhost) */}
      <Composition
        id="PortShort"
        component={PortShort}
        durationInFrames={PORT_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #04: why shake hands before sending data? (TCP three-way handshake) */}
      <Composition
        id="TcpShort"
        component={TcpShort}
        durationInFrames={TCP_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #05: when a letter is lost, how is it made up? (TCP ACK and retransmission) */}
      <Composition
        id="AckShort"
        component={AckShort}
        durationInFrames={ACK_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #06: waiting for every receipt sounds slow, why isn't it? (TCP window) */}
      <Composition
        id="WindowShort"
        component={WindowShort}
        durationInFrames={WINDOW_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #07: how does a computer know the network is jammed? (TCP congestion control) */}
      <Composition
        id="CongestionShort"
        component={CongestionShort}
        durationInFrames={CONGESTION_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #08: packets arrive out of order, why isn't the photo scrambled? (TCP sequence numbers) */}
      <Composition
        id="OrderShort"
        component={OrderShort}
        durationInFrames={ORDER_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #09: a video call skips, why aren't the lost pictures sent again? (UDP) */}
      <Composition
        id="UdpShort"
        component={UdpShort}
        durationInFrames={UDP_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #10: a part of the picture is lost, how is it back without sending it again? (FEC) */}
      <Composition
        id="FecShort"
        component={FecShort}
        durationInFrames={FEC_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #11: the network changes on the way out, why does the connection go on? (QUIC migration) */}
      <Composition
        id="MigrateShort"
        component={MigrateShort}
        durationInFrames={MIGRATE_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #12: one photo is stuck, why do the others wait too? (head-of-line blocking) */}
      <Composition
        id="QueueShort"
        component={QueueShort}
        durationInFrames={QUEUE_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #14: only half a second late, why does the picture stop? (playback buffer) */}
      <Composition
        id="FreezeShort"
        component={FreezeShort}
        durationInFrames={FREEZE_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
