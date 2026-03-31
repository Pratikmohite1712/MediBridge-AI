import { useParams, useNavigate } from "react-router-dom";
import { JitsiMeeting } from "@jitsi/react-sdk";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const AudioCall = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const navigate = useNavigate();
  const [hasPermissions, setHasPermissions] = useState<boolean | null>(null);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(() => setHasPermissions(true))
      .catch(() => setHasPermissions(false));
  }, []);

  if (hasPermissions === false) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-black p-4 text-center">
        <p className="mb-4 text-lg text-red-500">Microphone access is required for consultation.</p>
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
          <span className="font-semibold text-secondary">Audio Consultation</span>
        </div>
      </motion.div>

      <div className="flex-1 opacity-0 pointer-events-none absolute inset-0">
        {hasPermissions && (
          <JitsiMeeting
            domain="meet.jit.si"
            roomName={`consultation-${appointmentId}`}
            configOverwrite={{
              startVideoMuted: 1,
              startWithVideoMuted: true,
              startWithAudioMuted: false,
              disableModeratorIndicator: true,
              enableEmailInStats: false,
              prejoinPageEnabled: false,
              toolbarButtons: ['chat', 'hangup', 'microphone', 'raisehand', 'settings', 'stats', '__end']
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
              externalApi.executeCommand("toggleVideo");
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

      <div className="flex flex-col items-center pt-32 h-screen z-50 text-white pointer-events-none">
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="flex h-32 w-32 items-center justify-center rounded-full bg-secondary text-secondary-foreground shadow-lg mb-8"
          >
           Audio active
          </motion.div>
          <p className="text-muted-foreground mt-4">Connecting to Audio Call Room...</p>
          <button 
           className="mt-8 rounded-full bg-red-600 px-6 py-3 font-semibold text-white z-50 pointer-events-auto"
           onClick={() => navigate("/appointments")}
          >
             End Call
          </button>
      </div>

    </div>
  );
};

export default AudioCall;
