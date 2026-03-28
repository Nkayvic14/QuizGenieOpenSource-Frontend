const VariantButton = ({
  onClick,
  children,
  variant = "primary",
  className = "",
  ...props
}) => {
  const baseStyles =
    "px-6 py-2 rounded-xl font-semibold text-lg transition-all duration-200 text-sm";
  const variants = {
    primary:
      "bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl",
    secondary:
      "bg-transparent border-2 border-blue-600 text-blue-600 hover:bg-blue-50",
    ghost: "bg-transparent border-2 border-white text-white hover:bg-white/10",
    outline: "bg-white text-blue-600 hover:bg-gray-100",
    social:
      "bg-white text-gray-600 hover:bg-gray-50 border border-gray-300 shadow-sm",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

const SocialButton = ({ icon, provider, onClick }) => {
  return (
    <VariantButton
      variant="social"
      size="small"
      className="flex-1 flex items-center justify-between gap-2 text-sm "
      onClick={onClick}
    >
      {icon}
      <span className="flex-1 text-center">{provider}</span>
    </VariantButton>
  );
};

const Button = {
  VariantButton,
  SocialButton,
};

export default Button;
