import AiIcon  from "../../assets/ai.svg?react";
import Analytics from "../../assets/analytics.svg?react";
import Time from "../../assets/time.svg?react";
import Card from "../ui/Card";
const Features = () => {
  const { FeatureCard } = Card;

  const features = [
    {
      icon: AiIcon ,
      title: "AI-Powered Generation",
      description:
        "Upload your lecture notes and watch as our AI instantly creates relevant, engaging quizzes tailored to your content.",
      color: "bg-blue-600",
    },
    {
      icon: Analytics,
      title: "Advanced Analytics",
      description:
        "Track student performance, identify knowledge gaps, and optimize your teaching strategy with detailed insights.",
      color: "bg-cyan-400",
    },
    {
      icon: Time,
      title: "Save Time",
      description:
        "Reduce quiz creation time from hours to minutes. Focus on teaching while we handle the assessment generation.",
      color: "bg-green-600",
    },
  ];

  return (
    <section className="py-12 md:py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why Choose QuizGenie?
          </h2>
          <p className="text-base md:text-xl text-gray-600 max-w-3xl mx-auto">
            Streamline your teaching workflow with intelligent automation and
            comprehensive analytics
          </p>
        </div>

        {/* <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div> */}
        <div className="md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-8">
          <div className="flex md:contents gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
            {features.map((feature, index) => (
              <div
                key={index}
                className="shrink-0 w-[85vw] md:w-auto snap-center h-full"
              >
                <FeatureCard {...feature} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
