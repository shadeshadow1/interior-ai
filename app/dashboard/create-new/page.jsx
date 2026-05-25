"use client";

import { eq } from "drizzle-orm";
import React, { useContext, useState } from "react";
import ImageSelection from "./_components/ImageSelection";
import RoomType from "./_components/RoomType";
import DesignType from "./_components/DesignType";
import AdditionalReq from "./_components/AdditionalReq";
import CustomLoading from "./_components/CustomLoading";
import AiOutputDialog from "./_components/AiOutputDialog";
import axios from "axios";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/config/firebaseConfig";
import { useUser } from "@clerk/nextjs";
import { UserDetailContext } from "../../_context/UserDetailContext";
import { db } from "@/config/db";
import { Users } from "@/config/schema";

function CreateNew() {
  const { user } = useUser();
  const { userDetail, setUserDetail } = useContext(UserDetailContext);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [aiOutputImage, setAiOutputImage] = useState();
  const [openOutputDialog, setOpenOutputDialog] = useState(false);
  const [orgImage, setOrgImage] = useState();

  const onHandleInputChange = (value, fieldName) => {
    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    console.log(formData);
  };

  const generateAllImage = async () => {
    try {
      setLoading(true);
      const rawImageUrl = await saveRawImageToFirebase();
      const result = await axios.post("/api/interior-ai", {
        imageUrl: rawImageUrl,
        roomType: formData?.roomType,
        designType: formData?.designType,
        additionalReq: formData?.additionalReq,
        userEmail: user?.primaryEmailAddress?.emailAddress,
      });
      setAiOutputImage(result.data.result);
      await updateUserCredits();
      setOpenOutputDialog(true);
      setLoading(false);
      console.log("result", result.data);
    } catch (error) {
      setLoading(false);
      console.error("generateAllImage error:", error.response?.data || error);
    }
  };

  const updateUserCredits = async () => {
    const newCredits = Number(userDetail?.credits || 0) - 1;

    const result = await db
      .update(Users)
      .set({
        credits: newCredits,
      })
      .where(eq(Users.id, userDetail?.id))
      .returning({ id: Users.id });

    if (result?.length) {
      setUserDetail((prev) => ({
        ...prev,
        credits: newCredits,
      }));

      return result[0]?.id;
    }
  };

  const convertImageToJpeg = (file) => {
    return new Promise((resolve, reject) => {
      const image = new Image();
      const objectUrl = URL.createObjectURL(file);

      image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;

        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);

            if (!blob) {
              reject(new Error("Failed to convert image to JPEG."));
              return;
            }

            resolve(blob);
          },
          "image/jpeg",
          0.92
        );
      };

      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Failed to load selected image."));
      };

      image.src = objectUrl;
    });
  };

  const saveRawImageToFirebase = async () => {
    const jpegImage = await convertImageToJpeg(formData.image);
    const fileName = `${Date.now()}_raw.jpg`;
    const imageRef = ref(storage, `interior-ai/${fileName}`);

    await uploadBytes(imageRef, jpegImage, {
      contentType: "image/jpeg",
    }).then(() => {
      console.log("File Uploaded...");
    });

    const downloadUrl = await getDownloadURL(imageRef);
    console.log(downloadUrl);
    setOrgImage(downloadUrl);
    return downloadUrl;
  };

  return (
    <div>
      <h2
        style={{
          color: "purple",
          fontWeight: "bold",
          fontSize: "2.5rem",
          textAlign: "center",
        }}
      >
        Create AI Interior
      </h2>
      {loading ? (
        <CustomLoading />
      ) : (
        <div className="grid grid-cols-2 gap-8 p-6">
          <div>
            <ImageSelection
              selectedFile={(value) => onHandleInputChange(value, "image")}
            />
          </div>
          <div>
            <RoomType
              selectedRoomType={(value) =>
                onHandleInputChange(value, "roomType")
              }
            />
            <DesignType
              selectedDesignType={(value) =>
                onHandleInputChange(value, "designType")
              }
            />
            <AdditionalReq
              additionalReqInput={(value) =>
                onHandleInputChange(value, "additionalReq")
              }
            />
            <button
              className="btn btn-primary w-full"
              onClick={generateAllImage}
            >
              Generate
            </button>
            <p className="text-gray-500">Each generation costs one credit</p>
            <AiOutputDialog
              openDialog={openOutputDialog}
              setOpenDialog={setOpenOutputDialog}
              orgImage={orgImage}
              aiImage={aiOutputImage}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default CreateNew;
