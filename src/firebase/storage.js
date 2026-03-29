import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

export const uploadFileToStorage = async (file, folderName = "uploads") => {
  if (!file) return "";

  const fileName = `${Date.now()}-${file.name}`;
  const storageRef = ref(storage, `${folderName}/${fileName}`);

  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);

  return downloadURL;
};