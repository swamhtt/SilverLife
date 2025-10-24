import React from "react";
import {
  FlatList,
  ScrollView,
  SectionList,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
};

// Helper to check if children contain a list
function containsList(children: React.ReactNode): boolean {
  let hasList = false;
  React.Children.forEach(children, (child) => {
    if (
      React.isValidElement(child) &&
      (child.type === FlatList || child.type === SectionList)
    ) {
      hasList = true;
    }
  });
  return hasList;
}

export default function PageLayout({ children, style }: Props) {
  const hasList = containsList(children);

  return (
    <SafeAreaView style={styles.safeArea}>
      {hasList ? (
        // ✅ If children include a FlatList/SectionList → just wrap with View
        <View style={[styles.container, style]}>{children}</View>
      ) : (
        // ✅ Otherwise, keep using ScrollView
        <ScrollView contentContainerStyle={[styles.container, style]}>
          {children}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC", // consistent background
  },
  container: {
    flexGrow: 1,
    padding: 20, // consistent padding
  },
});
