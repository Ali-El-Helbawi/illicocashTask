import Toast from 'react-native-simple-toast';
import { COLORS } from '../theme';
type ToastProps = {
  title?: string;
  backgroundColor?: string;
  textColor?: string;
  gravity?: any;
  duration?: number;
  xOffset?: number;
  yOffset?: number;
};

export const showToast = ({
  title = '',
  backgroundColor = COLORS.blue,
  gravity = Toast.TOP,
  duration = 3,
  xOffset = 0,
  yOffset = 100,
  textColor = 'white',
}: ToastProps) => {
  const options = {
    backgroundColor: backgroundColor,
    textColor: textColor,
  };
  Toast.showWithGravityAndOffset(
    title,
    duration,
    gravity,
    xOffset,
    yOffset,
    options,
  );
};
