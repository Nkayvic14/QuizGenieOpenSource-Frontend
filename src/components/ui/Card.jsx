const FeatureCard = ({ icon: Icon, title, description, color }) => {
  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow text-center">
      <div className="flex justify-center">
        <div
          className={`${color} w-14 h-14 rounded-xl flex items-center justify-center mb-6`}
        >
          <Icon className="w-6 h-6 text-white " />
        </div>
      </div>
      <h3 className="text-2xl font-semibold text-gray-900 mb-4 text-center">
        {title}
      </h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
};

const FormCard = ({ children, className = "" }) => {
  return (
    <div className={`bg-white rounded-2xl p-8 shadow-sm ${className}`}>
      {children}
    </div>
  );
};

const StatCard = ({
  icon: Icon,
  title,
  value,
  change,
  bgColor,
  iconColor,
  isTime = false,
}) => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div
          className={`w-10 h-10 rounded-lg ${bgColor} flex items-center justify-center`}
        >
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        <span
          className={`text-sm font-medium ${
            isTime ? "text-gray-600" : "text-green-600"
          }`}
        >
          {change}
        </span>
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mb-1">{value}</h3>
      <p className="text-gray-600 text-sm">{title}</p>
    </div>
  );
};
const Card = {
  FeatureCard,
  FormCard,
  StatCard,
};

export default Card;
