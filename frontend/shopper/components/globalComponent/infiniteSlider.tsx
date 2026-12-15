export const InfiniteSlider = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="w-full select-none overflow-x-auto scrollbar-hide">
      <div className="flex w-max gap-4">
        <div className="flex shrink-0 gap-4">{children}</div>
      </div>
    </div>
  );
};