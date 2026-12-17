import ApiResponse
  from "../utils/ApiResponse.js";

import {
  createResumeService,
  listResumesService,
  getResumeService,
  updateResumeService,
  deleteResumeService,
  duplicateResumeService,
  favoriteResumeService,
  importResumesService,
} from "../services/resumeService.js";

export async function createResume(
  req, res
) {
  const data =
    await createResumeService(
      req.user._id,
      req.validated.body
    );

  return res.status(201).json(
    new ApiResponse(
      201,
      data,
      "Resume created successfully."
    )
  );
}

export async function listResumes(
  req, res
) {
  const { resumes, meta } =
    await listResumesService(
      req.user._id,
      req.validated.query
    );

  return res.status(200).json(
    new ApiResponse(
      200,
      resumes,
      "Resumes fetched successfully.",
      meta
    )
  );
}

export async function getResume(
  req, res
) {
  const data =
    await getResumeService(
      req.user._id,
      req.validated.params.id
    );

  return res.status(200).json(
    new ApiResponse(
      200,
      data,
      "Resume fetched successfully."
    )
  );
}

export async function updateResume(
  req, res
) {
  const data =
    await updateResumeService(
      req.user._id,
      req.validated.params.id,
      req.validated.body
    );

  return res.status(200).json(
    new ApiResponse(
      200,
      data,
      "Resume updated successfully."
    )
  );
}

export async function deleteResume(
  req, res
) {
  await deleteResumeService(
    req.user._id,
    req.validated.params.id,
    req.validated.body.revision
  );

  return res.status(204).end();
}

export async function duplicateResume(
  req, res
) {
  const data =
    await duplicateResumeService(
      req.user._id,
      req.validated.params.id,
      req.validated.body
    );

  return res.status(201).json(
    new ApiResponse(
      201,
      data,
      "Resume duplicated successfully."
    )
  );
}

export async function favoriteResume(
  req, res
) {
  const data =
    await favoriteResumeService(
      req.user._id,
      req.validated.params.id,
      req.validated.body
    );

  return res.status(200).json(
    new ApiResponse(
      200,
      data,
      "Favorite status updated."
    )
  );
}

export async function importResumes(
  req, res
) {
  const data =
    await importResumesService(
      req.user._id,
      req.validated.body.resumes
    );

  return res.status(200).json(
    new ApiResponse(
      200,
      data,
      "Resume import processed."
    )
  );
}