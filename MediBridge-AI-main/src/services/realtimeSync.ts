export type SyncEvent = 
  | { type: 'NEW_APPOINTMENT' }
  | { type: 'APPOINTMENT_APPROVED', payload: { id: string } }
  | { type: 'APPOINTMENT_REJECTED', payload: { id: string } };

const channel = new BroadcastChannel("medibridge_sync");

export const subscribeToSync = (callback: (event: SyncEvent) => void) => {
  const handler = (event: MessageEvent<SyncEvent>) => {
    callback(event.data);
  };
  channel.addEventListener("message", handler);
  return () => channel.removeEventListener("message", handler);
};

export const publishSync = (event: SyncEvent) => {
  channel.postMessage(event);
};
