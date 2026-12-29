import npeImage from '../assets/npePPC.png';
import sgImage from '../assets/sternG.png';
import pitchImage from '../assets/pitchCor.png';

export const projects = [
  {
    id: 1,
    title: 'Three-Body Problem NPE',
    desc: 'Applied Neural Posterior Estimation (NPE) to the chaotic three-body problem. Includes full research paper and codebase co-authored with my friend Taric Somani.',
    link: 'https://github.com/7ar1c/three_body_npe/blob/main/final_results/Neural%20Posterior%20Estimation%20Chaotic%20Three%20Body%20Problem.pdf',
    linkLabel: 'View Paper & Repo',
    image: npeImage,
  },
  {
    id: 2,
    title: 'Stern-Gerlach Simulation',
    desc: 'A Jupyter Notebook simulation exploring the foundational Stern-Gerlach quantum mechanics experiment.',
    link: 'https://github.com/willpudupakkam/python-playground/blob/main/Physics/stern-gerlach.ipynb',
    linkLabel: 'View Notebook',
    image: sgImage,
  },
  {
    id: 3,
    title: 'Pitch Correction Software',
    desc: 'An audio processing tool that ingests an audio file and allows users to selectively pitch-correct any chosen segment.',
    link: 'https://github.com/willpudupakkam/python-playground/tree/main/Pitch-correction',
    linkLabel: 'View Source',
    image: pitchImage,
  },
];