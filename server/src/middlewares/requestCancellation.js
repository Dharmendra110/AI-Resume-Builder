export default function requestCancellation(
  req,
  res,
  next
) {
  const controller =
    new AbortController();

  function abort() {
    if (!res.writableFinished) {
      controller.abort(
        new Error(
          "Client disconnected."
        )
      );
    }

    cleanup();
  }

  function cleanup() {
    req.off("aborted", abort);

    res.off("close", abort);

    res.off("finish", cleanup);
  }

  req.on("aborted", abort);

  res.on("close", abort);

  res.on("finish", cleanup);

  req.aiSignal =
    controller.signal;

  if (req.aborted || res.destroyed) {
    abort();
  }

  next();
}