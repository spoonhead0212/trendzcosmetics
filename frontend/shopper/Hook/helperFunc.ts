import { useEffect } from "react";

export const stopScroll = () => {
  useEffect(() => {
    // Disable scrolling on the main page
    document.body.style.overflow = 'hidden';

    // Re-enable scrolling when modal unmounts/closes
    return () => {
      document.body.style.overflow = '';
    };
  }, []);
}