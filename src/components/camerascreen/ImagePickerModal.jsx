import React from 'react';
import CustomBottomSheet from '../CustomBottomSheet';

const ImagePickerModal = ({ 
  isVisible, 
  onClose, 
  onOpenCamera, 
  onOpenGallery 
}) => {
  return (
    <CustomBottomSheet
      isVisible={isVisible}
      onClose={onClose}
      title="Select Image"
      options={[
        {
          title: 'Camera',
          subtitle: 'Take a photo',
          icon: 'camera-alt',
          color: '#4CAF50',
          onPress: onOpenCamera,
        },
        {
          title: 'Gallery',
          subtitle: 'Choose from gallery',
          icon: 'photo-library',
          color: '#2196F3',
          onPress: onOpenGallery,
        },
      ]}
    />
  );
};

export default ImagePickerModal; 