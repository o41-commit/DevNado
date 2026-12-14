import { FaArrowUpRightFromSquare, FaGithub } from "react-icons/fa6";
import Project1 from "../images/Project 1.jpeg";
import Project2 from "../images/Project 2.jpeg";
import Project4 from "../images/Project 4.jpeg";
import Project5 from "../images/Project 5.jpeg";
import Project6 from "../images/portico.png";
import Project7 from "../images/IslandMart.jpg";

const Project = () => {


const projects = [
  {
    id: "01",
    name: "IslandMart",
    image: Project7,
    link: "https://island-mart.vercel.app/",
    tags: ["React", "Node.js", "Express", "MongoDB", "Cloudinary"],
    desc: "A full-featured multi-vendor e-commerce marketplace designed to connect customers with sellers through a seamless online shopping experience. Incorporates product discovery, shopping cart management, secure authentication, order processing, customer reviews, loyalty rewards, and an administrative dashboard for managing marketplace operations.",
  },
  {
    id: "02",
    name: "ExamNest",
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=85",
    link: "https://exam-nest.vercel.app/",
    tags: ["React", "Node.js", "Express", "MongoDB"],
    desc: "A comprehensive computer-based testing (CBT) and examination preparation platform designed to help students prepare for competitive examinations. Features an extensive question bank, structured examination categories, interactive practice sessions, performance tracking, and a scalable backend architecture for managing users, questions, and examination activities.",
  },
  {
    id: "03",
    name: "Portico",
    image: Project6,
    link: "https://portico-eight-jade.vercel.app/",
    tags: ["React", "Node.js", "Express", "MongoDB", "Tailwind CSS"],
    desc: "A modern multi-vendor marketplace that bridges the gap between online shopping and professional service discovery. Enables users to purchase physical products, discover skilled professionals, explore service listings, and connect with providers through an integrated marketplace experience. Features dedicated seller and professional dashboards, location-based discovery, KYC verification workflows, order management, customer protection mechanisms, and a comprehensive administrative management system.",
  },
  {
    id: "04",
    name: "NielJoe",
    image: "https://images.unsplash.com/photo-1774653273863-a689ee748eee?auto=format&fit=crop&fm=jpg&q=85&w=1600",
    link: "https://nieljoe.com/",
    tags: ["React", "Node.js", "MongoDB", "Cloudinary"],
    desc: "A premium e-commerce platform specializing in luxury wristwatches and lifestyle accessories. Designed to deliver an elegant shopping experience through refined product presentation, intuitive navigation, responsive layouts, and streamlined purchasing functionality.",
  },
  {
    id: "05",
    name: "Mobile Savings Plan",
    image: Project1,
    link: "https://mobileplansasset.com/",
    tags: ["React", "Node.js", "Express", "Tailwind CSS"],
    desc: "A fintech platform designed to simplify digital savings and financial planning through an intuitive user experience. Features a structured savings interface, interactive financial dashboards, and a responsive architecture built to support seamless user interactions and efficient financial management.",
  },
  {
    id: "06",
    name: "SwiftLogix",
    image: Project4,
    link: "https://swiftlogix-plc.vercel.app/",
    tags: ["React", "Vite", "Tailwind CSS", "AOS"],
    desc: "A modern logistics and transportation website designed to showcase supply chain services and streamline customer engagement. Features structured service presentations, responsive layouts, interactive sections, and conversion-focused interfaces that communicate logistics solutions with clarity and professionalism.",
  },
  {
    id: "07",
    name: "IRONGYM",
    image: Project5,
    link: "https://irongym-rose.vercel.app/",
    tags: ["React", "CSS3", "Tailwind CSS", "Framer Motion"],
    desc: "A modern fitness and gym website designed to promote fitness services and improve member engagement. Features interactive class presentations, trainer profiles, membership information, responsive layouts, and engaging animations that create an immersive digital experience.",
  },
];


  
  return (
    <section
      id="projects"
      className="relative w-full py-20 px-4 sm:px-6 md:px-16 overflow-hidden"
    >
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/3 w-[300px] h-[300px] bg-red-600/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-[350px] h-[350px] bg-slate-800/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-6xl w-full mx-auto relative z-10">
        {/* Section Heading */}
        <div className="text-center mb-24">
          <span className="text-xs font-semibold tracking-widest text-red-500 uppercase px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20">
            Portfolio
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mt-4">
            Selected{" "}
            <span className="bg-gradient-to-r from-red-500 to-red-400 bg-clip-text text-transparent">
              Projects
            </span>
          </h2>
          <p className="text-sm sm:text-base text-gray-400 max-w-lg mx-auto mt-4 font-light">
            A hand-picked selection of production-ready web and mobile
            applications I have designed, built, and deployed.
          </p>
        </div>

        {/* Projects List */}
        <div className="space-y-24 md:space-y-36">
          {projects.map((project, idx) => {
            // Determine if layout should be reversed (desktop-only alternation)
            const isEven = idx % 2 === 1;

            return (
              <div
                key={project.id}
                className={`flex flex-col lg:items-center gap-8 lg:gap-16 ${
                  isEven ? "lg:flex-row-reverse" : "lg:flex-row"
                }`}
              >
                {/* 1. Image Container (Responsive, includes slide animations) */}
                <div
                  className={`w-full lg:w-1/2 flex justify-center ${
                    isEven
                      ? "animate-[slideInRight_1s_ease-out_forwards]"
                      : "animate-[slideInLeft_1s_ease-out_forwards]"
                  }`}
                >
                  <div className="relative w-full aspect-[4/3] max-w-[500px] group cursor-pointer">
                    {/* Shadow Ambient Red Glow behind image */}
                    <div className="absolute inset-0 bg-red-500/10 rounded-2xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 pointer-events-none" />

                    {/* Floating Wireframe Outline */}
                    <div className="absolute -inset-3 rounded-2xl border border-red-500/10 transition-all duration-500 group-hover:scale-102 group-hover:border-red-500/30" />

                    {/* Actual Image wrapper */}
                    <div className="w-full h-full rounded-2xl overflow-hidden border border-white/5 bg-slate-900 shadow-2xl transition-all duration-500 group-hover:border-red-500/40 group-hover:shadow-[0_12px_40px_rgba(239,68,68,0.15)]">
                      <img
                        src={project.image}
                        alt={project.name}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out scale-100 group-hover:scale-105"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Text Content Container */}
                <div
                  className={`w-full lg:w-1/2 flex flex-col justify-center text-left ${
                    isEven
                      ? "animate-[slideInLeft_1s_ease-out_forwards]"
                      : "animate-[slideInRight_1s_ease-out_forwards]"
                  }`}
                >
                  {/* Floating ID Number */}
                  <span className="text-4xl md:text-5xl font-black tracking-widest text-slate-900 border-b border-white/5 pb-2 select-none">
                    {project.id}
                  </span>

                  {/* Project Name */}
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-4">
                    {project.name}
                  </h3>

                  {/* Project Description */}
                  <p className="text-sm sm:text-base text-gray-400 font-light leading-relaxed mt-4">
                    {project.desc}
                  </p>

                  {/* Built-with Badges */}
                  <div className="flex flex-wrap gap-2 mt-6">
                    {project.tags.map((tag, tagIdx) => (
                      <span
                        key={tagIdx}
                        className="text-[10px] sm:text-xs font-semibold tracking-wider text-gray-300 px-3 py-1 rounded-full bg-white/5 border border-white/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Interactive CTA buttons */}
                  <div className="flex items-center gap-4 mt-8">
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold tracking-wider text-white bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 transition-all duration-300 hover:shadow-[0_0_15px_rgba(239,68,68,0.4)] group"
                    >
                      Live Preview
                      <FaArrowUpRightFromSquare
                        size={11}
                        className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Project;
