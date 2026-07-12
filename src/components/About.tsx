import { Film, Palette, Scissors, Wand2, Zap, Award } from 'lucide-react';

const About = () => {
  const tools = [
    { name: 'Adobe Premiere Pro', icon: Scissors },
    { name: 'After Effects', icon: Wand2 },
  ];

  const skills = [
    { name: 'Color Grading', icon: Palette },
    { name: 'Motion Graphics', icon: Zap },
    { name: 'Sound Design', icon: Award },
    { name: 'Storytelling', icon: Film },
  ];

  return (
    <section id="about" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            About Me
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Passionate about transforming raw footage into captivating visual experiences.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          <div className="order-2 lg:order-1">
            <div className="prose prose-lg text-gray-700 space-y-4">
              <p className="text-lg leading-relaxed">
                Hi, I'm Muhammad Umar, a passionate video editor with over 4 years of professional experience.
              </p>
              <p className="text-lg leading-relaxed">
                I started my career at <strong>Zavian Marketing Agency</strong>, where I worked for 3 years honing my skills in creative storytelling and brand visuals. After that, I joined <strong>ZSIDEO Agency</strong>, collaborating on high-end projects for 1 year before starting my solo journey as a freelance editor.
              </p>
              <p className="text-lg leading-relaxed">
                Currently, I'm pursuing my degree in <strong>Media Sciences</strong>, which I will complete in 2027.
              </p>
              <p className="text-lg leading-relaxed">
                My work blends technical precision with creative vision, helping brands and individuals bring their ideas to life through compelling video content.
              </p>
            </div>
          </div>

          <div className="order-1 lg:order-2 flex justify-center">
            <div className="relative">
              <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full overflow-hidden shadow-2xl ring-4 ring-gray-200">
                <img
                  src="https://i.ibb.co/qL5JRVHS/13-DEF2-C0-34-E4-4664-91-CD-D1-C72-FD88617-1-201-a.jpg"
                  alt="Muhammad Umar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -right-4 bg-gray-900 text-white p-4 rounded-lg shadow-xl">
                <p className="font-bold text-3xl">4+</p>
                <p className="text-sm text-gray-300">Years Experience</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-16">
          <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 text-center">
            Software & Tools
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {tools.map((tool, index) => {
              const Icon = tool.icon;
              return (
                <div
                  key={index}
                  className="bg-gray-50 rounded-lg p-6 text-center hover:bg-gray-900 hover:text-white transition-all duration-300 transform hover:scale-105 shadow-md"
                >
                  <Icon className="w-10 h-10 mx-auto mb-3" />
                  <p className="font-semibold">{tool.name}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 text-center">
            Core Skills
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {skills.map((skill, index) => {
              const Icon = skill.icon;
              return (
                <div
                  key={index}
                  className="bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-lg p-6 text-center transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  <Icon className="w-10 h-10 mx-auto mb-3" />
                  <p className="font-semibold">{skill.name}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
