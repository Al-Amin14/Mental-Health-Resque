const Avatar = ({ name }) => (
  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-700 text-lg font-bold text-white">
    {(name || "?").trim().charAt(0).toUpperCase()}
  </div>
);

export default Avatar;
