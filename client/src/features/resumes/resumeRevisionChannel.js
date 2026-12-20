// Advisory same-origin tab notification. MongoDB revision checks are authoritative.
// No resume content, credentials, or tokens are sent or persisted.
export function openResumeRevisionChannel({ accountId, resumeId, onRevision, Channel }) {
  let channel;
  try {
    if (typeof Channel === "function") {
      channel = new Channel(JSON.stringify(["resume-revision", accountId, resumeId]));
      channel.onmessage = ({ data }) => {
        if (data?.type === "saved" && Number.isSafeInteger(data.revision) && data.revision >= 0) {
          onRevision(data.revision);
        }
      };
    }
  } catch {
    // Unsupported environments still have server optimistic concurrency.
  }
  return {
    publish(revision) {
      try { channel?.postMessage({ type: "saved", revision }); } catch { /* advisory */ }
    },
    close() {
      if (channel) {
        channel.onmessage = null;
        channel.close();
      }
    },
  };
}
