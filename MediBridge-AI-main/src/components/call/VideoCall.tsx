import { useParams, useNavigate } from "react-router-dom";
import { JitsiMeeting } from "@jitsi/react-sdk";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const VideoCall = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const navigate = useNavigate();
  const [hasPermissions, setHasPermissions] = useState<boolean | null>(null);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(() => setHasPermissions(true))
      .catch(() => setHasPermissions(false));
  }, []);

  if (hasPermissions === false) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-black p-4 text-center">
        <p className="mb-4 text-lg text-red-500">Camera or microphone access is required for consultation.</p>
        <button
          onClick={() => navigate("/appointments")}
          className="rounded-xl bg-primary px-6 py-2 text-primary-foreground font-medium"
        >
          Return to Appointments
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex h-screen w-full flex-col bg-black">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between bg-black/50 p-4 text-white backdrop-blur-md"
      >
        <button
          onClick={() => navigate("/appointments")}
          className="flex items-center gap-2 rounded-lg bg-white/20 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-white/30"
        >
          <ArrowLeft className="h-4 w-4" /> Exit
        </button>
        <div className="flex flex-col items-end">
          <span className="font-semibold">Video Consultation</span>
        </div>
      </motion.div>

      <div className="flex-1">
        {hasPermissions && (
          <JitsiMeeting
            domain="meet.jit.si"
            roomName={`consultation-${appointmentId}`}
            configOverwrite={{
              startWithAudioMuted: false,
              startWithVideoMuted: false,
              disableModeratorIndicator: true,
              enableEmailInStats: false,
              prejoinPageEnabled: false,
              toolbarButtons: ['camera', 'chat', 'closedcaptions', 'desktop', 'download', 'embedmeeting', 'etherpad', 'feedback', 'filmstrip', 'fullscreen', 'hangup', 'help', 'highlight', 'invite', 'linktosalesforce', 'livestreaming', 'microphone', 'mute-everyone', 'mute-video-everyone', 'participants-pane', 'profile', 'raisehand', 'recording', 'security', 'select-background', 'settings', 'shareaudio', 'sharedvideo', 'shortcuts', 'stats', 'tileview', 'toggle-camera', 'videoquality', '__end']
            }}
            interfaceConfigOverwrite={{
              DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
              HIDE_INVITE_MORE_HEADER: true,
            }}
            userInfo={{
              displayName: "Patient/Doctor",
              email: "user@medibridge.com"
            }}
            onApiReady={(externalApi) => {
              // Custom hook to fire when the call ends
              externalApi.addListener("videoConferenceLeft", () => {
                navigate("/appointments");
              });
            }}
            getIFrameRef={(iframeRef) => {
              iframeRef.style.height = "100%";
              iframeRef.style.width = "100%";
            }}
          />
        )}
      </div>
    </div>
  );
};

export default VideoCall;
