/* eslint-disable react/prop-types */
import { Button, Upload, message } from "antd";
import { PaperClipOutlined } from "@ant-design/icons";
import { useState, useEffect } from "react";
import "./UploadMedia.css";

const UploadButtons = ({ onMediaUpload, clearFiles,setClearFiles }) => {
  const [fileList, setFileList] = useState([]);

  // Límites configurables
  const FILE_LIMITS = {
    IMAGE: 5 * 1024 * 1024, // 5MB para imágenes
    VIDEO: 20 * 1024 * 1024, // 20MB para video
    AUDIO: 10 * 1024 * 1024, // 10MB para audio
    TOTAL: 30 * 1024 * 1024, // Límite combinado para todos los archivos
  };

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'video/mp4',
    'video/quicktime',
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
  ];

  const handleFileChange = ({ fileList }) => {
    // Validar antes de actualizar el estado
    const validFiles = fileList.filter(file => {
      // Verificar tipo
      if (!allowedTypes.includes(file.type)) {
        message.error(`Invalid file format`);
        return false;
      }

      // Verificar tamaño según tipo
      let maxSize;
      if (file.type.startsWith('image/')) maxSize = FILE_LIMITS.IMAGE;
      else if (file.type.startsWith('video/')) maxSize = FILE_LIMITS.VIDEO;
      else if (file.type.startsWith('audio/')) maxSize = FILE_LIMITS.AUDIO;
      else maxSize = FILE_LIMITS.IMAGE; 

      if (file.size > maxSize) {
        message.error(` Size cannot exceed ${maxSize / 1024 / 1024}MB`);
        return false;
      }

      return true;
    });

    // Validar tamaño total combinado
    const totalSize = validFiles.reduce((sum, file) => sum + file.size, 0);
    if (totalSize > FILE_LIMITS.TOTAL) {
      message.error(
        `Total files size cannot exceed ${FILE_LIMITS.TOTAL / 1024 / 1024}MB. ` +
        `Current selection: ${(totalSize / 1024 / 1024).toFixed(2)}MB`
      );
      return;
    }

    setFileList(validFiles);
    onMediaUpload(validFiles);
  };

  useEffect(() => {
    if (clearFiles) {
      setFileList([]);
      setClearFiles(false);
    }
  }, [clearFiles]);

  return (
    <Upload
      multiple
      onChange={handleFileChange}
      beforeUpload={() => false}
      fileList={fileList}
      accept=".jpg,.jpeg,.png,.gif,.mp4,.mov,.mp3,.wav,.ogg,.m4a,.aac"
      className="custom-upload"
    >
      <Button 
        icon={<PaperClipOutlined />} 
        shape="circle" 
       title="Supported formats: Images (JPEG/PNG/GIF), Videos (MP4/MOV), Audio (MP3/WAV/OGG)"
      />
    </Upload>
  );
};

export default UploadButtons;