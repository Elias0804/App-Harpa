// components/ParallaxScrollView.tsx

import { ScrollView, View, ViewProps } from 'react-native';
import { ReactNode } from 'react';

interface Props extends ViewProps {
  children: ReactNode;
}

export default function ParallaxScrollView({ children, ...props }: Props) {
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} {...props}>
      <View>{children}</View>
    </ScrollView>
  );
}
