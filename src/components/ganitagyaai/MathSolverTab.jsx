import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import MathInputCard from './MathInputCard';
import CreatorBanner from './CreatorBanner';

const MathSolverTab = ({
  mathText,
  setMathText,
  imagePreview,
  setImagePreview,
  loading,
  loadingMessage,
  onImageSelect,
  onSolve,
}) => {
  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <MathInputCard
        mathText={mathText}
        onMathTextChange={setMathText}
        imagePreview={imagePreview}
        onImageSelect={onImageSelect}
        onImageRemove={() => setImagePreview(null)}
        onSolve={onSolve}
        loading={loading}
        loadingMessage={loadingMessage}
      />

      <CreatorBanner />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 20,
    gap: 20,
  },
});

export default MathSolverTab;

