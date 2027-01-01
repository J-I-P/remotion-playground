import { Composition, Folder, Still } from "remotion";
import { LongCover, LongOpenerPreview, LongThumbnail, OPENER_FRAMES, SAMPLE } from "./long/opener";
import { OPENER as PAGE_LOAD_OPENER, PAGE_LOAD_FRAMES, PageLoadLong } from "./long/pageload/PageLoadLong";
import { OPENER as WHO_SEES_OPENER, WHO_SEES_FRAMES, WhoSeesLong } from "./long/whosees/WhoSeesLong";
import { OPENER, UPLOAD_CALL_FRAMES, UploadCallLong } from "./long/upload/UploadCallLong";
import { FPS as SHORT_FPS, shortDuration, StepShort } from "./shorts/StepShort";
import { autoBookkeeping } from "./shorts/episodes/auto-bookkeeping";
import { HTTPS_LOCK_FRAMES, HttpsLockShort } from "./shorts/https-lock/HttpsLockShort";
import { DNS_FRAMES, DnsShort } from "./shorts/dns/DnsShort";
import { PORT_FRAMES, PortShort } from "./shorts/port/PortShort";
import { TCP_FRAMES, TcpShort } from "./shorts/tcp/TcpShort";
import { ACK_FRAMES, AckShort } from "./shorts/ack/AckShort";
import { SHARE_FRAMES, ShareShort } from "./shorts/share/ShareShort";
import { TURN_FRAMES, TurnShort } from "./shorts/turn/TurnShort";
import { WIFI_FRAMES, WifiShort } from "./shorts/wifi/WifiShort";
import { WINDOW_FRAMES, WindowShort } from "./shorts/window/WindowShort";
import { CONGESTION_FRAMES, CongestionShort } from "./shorts/congestion/CongestionShort";
import { ORDER_FRAMES, OrderShort } from "./shorts/order/OrderShort";
import { UDP_FRAMES, UdpShort } from "./shorts/udp/UdpShort";
import { FEC_FRAMES, FecShort } from "./shorts/fec/FecShort";
import { CACHE_FRAMES, CacheShort } from "./shorts/cache/CacheShort";
import { FREEZE_FRAMES, FreezeShort } from "./shorts/freeze/FreezeShort";
import { MIGRATE_FRAMES, MigrateShort } from "./shorts/migrate/MigrateShort";
import { PAGE_FRAMES, PageShort } from "./shorts/page/PageShort";
import { QUEUE_FRAMES, QueueShort } from "./shorts/queue/QueueShort";
import { REPLAY as UDP_REPLAY, Replay as UdpReplay } from "./shorts/udp/Replay";
import { REPLAY as ORDER_REPLAY, Replay as OrderReplay } from "./shorts/order/Replay";
import { REPLAY as CONGESTION_REPLAY, Replay as CongestionReplay } from "./shorts/congestion/Replay";
import { REPLAY as FEC_REPLAY, Replay as FecReplay } from "./shorts/fec/Replay";
import { REPLAY as MIGRATE_REPLAY, Replay as MigrateReplay } from "./shorts/migrate/Replay";
import { REPLAY as QUEUE_REPLAY, Replay as QueueReplay } from "./shorts/queue/Replay";
import { REPLAY as DNS_REPLAY, Replay as DnsReplay } from "./shorts/dns/Replay";
import { REPLAY as PORT_REPLAY, Replay as PortReplay } from "./shorts/port/Replay";
import { REPLAY as HTTPSLOCK_REPLAY, Replay as HttpsLockReplay } from "./shorts/https-lock/Replay";
import { REPLAY as TCP_REPLAY, Replay as TcpReplay } from "./shorts/tcp/Replay";
import { REPLAY as ACK_REPLAY, Replay as AckReplay } from "./shorts/ack/Replay";
import { REPLAY as WINDOW_REPLAY, Replay as WindowReplay } from "./shorts/window/Replay";
import { REPLAY as CACHE_REPLAY, Replay as CacheReplay } from "./shorts/cache/Replay";
import { REPLAY as FREEZE_REPLAY, Replay as FreezeReplay } from "./shorts/freeze/Replay";
import { REPLAY as PAGE_REPLAY, Replay as PageReplay } from "./shorts/page/Replay";
import { REPLAY as TURN_REPLAY, Replay as TurnReplay } from "./shorts/turn/Replay";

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
      {/* Landscape film: ten times the speed, why is a small page not faster? (round trips) */}
      <Composition id="PageLoadLong" component={PageLoadLong} durationInFrames={PAGE_LOAD_FRAMES} fps={30} width={1920} height={1080} />
      <Still id="PageLoadLongThumbnail" component={LongThumbnail} defaultProps={PAGE_LOAD_OPENER} width={1920} height={1080} />
      {/* Landscape film: with https, who still sees you? (certificates, names, sizes) */}
      <Composition id="WhoSeesLong" component={WhoSeesLong} durationInFrames={WHO_SEES_FRAMES} fps={30} width={1920} height={1080} />
      <Still id="WhoSeesLongThumbnail" component={LongThumbnail} defaultProps={WHO_SEES_OPENER} width={1920} height={1080} />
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
      {/* Story Short #13: the site has a new photo, why do you still see the old one? (browser cache) */}
      <Composition
        id="CacheShort"
        component={CacheShort}
        durationInFrames={CACHE_FRAMES}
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
      {/* Story Short #15: somebody uploads, why is a web page slow too? (queue on the way out, round trips) */}
      <Composition
        id="PageShort"
        component={PageShort}
        durationInFrames={PAGE_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #16: how does a router decide who goes first? (fair queueing, fq_codel) */}
      <Composition
        id="TurnShort"
        component={TurnShort}
        durationInFrames={TURN_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #17: full Wi-Fi bars, why is it still slow? (shared airtime) */}
      <Composition
        id="WifiShort"
        component={WifiShort}
        durationInFrames={WIFI_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Story Short #18: one address for the whole home, who gets the reply? (NAPT) */}
      <Composition
        id="ShareShort"
        component={ShareShort}
        durationInFrames={SHARE_FRAMES}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* Measured runs, played back. Not part of any short: kept for the long films. */}
      <Folder name="Replays">
        <Composition id="UdpShort-Replay" component={UdpReplay} durationInFrames={UDP_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="OrderShort-Replay" component={OrderReplay} durationInFrames={ORDER_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="CongestionShort-Replay" component={CongestionReplay} durationInFrames={CONGESTION_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="FecShort-Replay" component={FecReplay} durationInFrames={FEC_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="MigrateShort-Replay" component={MigrateReplay} durationInFrames={MIGRATE_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="QueueShort-Replay" component={QueueReplay} durationInFrames={QUEUE_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="DnsShort-Replay" component={DnsReplay} durationInFrames={DNS_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="PortShort-Replay" component={PortReplay} durationInFrames={PORT_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="HttpsLockShort-Replay" component={HttpsLockReplay} durationInFrames={HTTPSLOCK_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="TcpShort-Replay" component={TcpReplay} durationInFrames={TCP_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="AckShort-Replay" component={AckReplay} durationInFrames={ACK_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="WindowShort-Replay" component={WindowReplay} durationInFrames={WINDOW_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="CacheShort-Replay" component={CacheReplay} durationInFrames={CACHE_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="FreezeShort-Replay" component={FreezeReplay} durationInFrames={FREEZE_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="PageShort-Replay" component={PageReplay} durationInFrames={PAGE_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
        <Composition id="TurnShort-Replay" component={TurnReplay} durationInFrames={TURN_REPLAY.len} fps={SHORT_FPS} width={1080} height={1920} />
      </Folder>
    </>
  );
};
