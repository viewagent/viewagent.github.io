# viewagent.github.io

Project page for "VLMs Control the View: Learning to Plan Camera Movements through Self-Exploration" (ICLR 2027).

- Live site: https://viewagent.github.io/
- Paper: https://arxiv.org/abs/2605.29563
- Code: https://github.com/mll-lab-nu/ViewAgent
- Models: https://huggingface.co/collections/MLL-Lab/viewagent-models
- Data: https://huggingface.co/collections/MLL-Lab/viewagent-datasets

Built with [Astro](https://astro.build/). A push to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`).

- `npm ci && npm run dev` runs the site locally.
- `src/data/paper.json` holds the table and curve values. Regenerate it from the paper source with
  `python scripts/extract_paper_data.py <paper>/iclr2027_camera_ready`; numbers in running text are edited by hand.
- `public/episodes/` and `src/data/episodes.json`: four released test episodes, before and after training, with the views re-rendered from the ScanNet meshes at 512 x 512.
- `public/graph.json`: the released view graph of one training scene (scene0304_00) after each round.
- `public/wall/`: views from the released ViewSuite-AI2-THOR dataset, used as the picture wall behind the title.
