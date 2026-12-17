// Google Drive links for files that are too big to keep in the repo

const DRIVE_PREVIEW = "https://drive.google.com/file/d/";
const DRIVE_DOWNLOAD = "https://drive.google.com/uc?export=download&id=";
const DRIVE_VIEW = "https://drive.google.com/uc?export=view&id=";

// Opens the PDF in the Drive viewer
export const getDrivePdfUrl = (id: string) => `${DRIVE_PREVIEW}${id}/preview`;

// Downloads the file
export const getDriveDownloadUrl = (id: string) => `${DRIVE_DOWNLOAD}${id}`;

// Shows an image or video directly
export const getDriveViewUrl = (id: string) => `${DRIVE_VIEW}${id}`;

// File ids come from the share link: drive.google.com/file/d/<id>/view
export const FILE_IDS = {
  pdfs: {
    studentCouncilCert: "1fDfN2pot5jXsLp5nq5nOZgrnU_dnXVPf",
  },
};
