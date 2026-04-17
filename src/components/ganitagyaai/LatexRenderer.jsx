import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import ReactNativeMathLatex from '@caporeista/reactnative-math-latex';

/**
 * LaTeX Renderer Component
 * Renders LaTeX mathematical expressions using KaTeX via WebView
 * 
 * @param {string} content - LaTeX string to render
 * @param {number} fontSize - Font size (default: 16)
 * @param {string} color - Text color (default: '#1e293b')
 */
const LatexRenderer = ({ content, fontSize = 16, color = '#1e293b' }) => {
  if (!content) {
    return null;
  }

  try {
    // Clean LaTeX content - remove $ delimiters if present
    let cleanedContent = content.trim();
    cleanedContent = cleanedContent.replace(/^\$+|\$+$/g, '');
    
    // Wrap in display math delimiters for KaTeX
    const mathContent = `$$${cleanedContent}$$`;

    return (
      <View style={styles.container}>
        <ReactNativeMathLatex
          style={[styles.latex, { fontSize, color }]}
        >
          {mathContent}
        </ReactNativeMathLatex>
      </View>
    );
  } catch (error) {
    console.error('LaTeX rendering error:', error);
    // Fallback to plain text if LaTeX rendering fails
    return (
      <Text style={[styles.fallbackText, { fontSize, color }]}>
        {content}
      </Text>
    );
  }
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: 'transparent',
  },
  latex: {
    width: '100%',
    backgroundColor: 'transparent',
  },
  fallbackText: {
    fontFamily: 'monospace',
    lineHeight: 24,
    padding: 12,
  },
});

export default LatexRenderer;

