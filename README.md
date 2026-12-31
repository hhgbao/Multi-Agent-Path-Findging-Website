# Charging Lab · Multi-Agent Robot Charging

[English](https://rickystar697-thechamp.github.io/charging-lab/) · [Tiếng Việt](https://rickystar697-thechamp.github.io/charging-lab/vi.html) · [Replay Lab](https://rickystar697-thechamp.github.io/charging-lab/replay/vi.html) · [Paper (PDF)](https://rickystar697-thechamp.github.io/charging-lab/paper/report.pdf)

**Comparative Evaluation of Centralized and Decentralized Multi-Agent Path Finding for Battery-Constrained Robot Charging Across Fleet Load and Communication Conditions**

Đinh Đức Thiện, Nguyễn Việt Hoàng, Hán Huy Gia Bảo and Phạm Vũ Hoàng Hà  
Group 07 · Foreign Trade University

Explore seven recorded scenarios, filter the benchmark by fleet size, network and charging capacity, and follow the evidence from the charts to the original tables. Replays show recorded simulator decisions. They do not run the planner on the visitor's device.

## Run the website locally

Download Charging-Lab-Website-Pages.zip from this repository. From its download directory, run the following commands in PowerShell with Python 3 installed.

```powershell
Expand-Archive -LiteralPath .\Charging-Lab-Website-Pages.zip -DestinationPath .\charging-lab
py -3 -m http.server 8000 --bind 127.0.0.1 --directory .\charging-lab
```

Open http://127.0.0.1:8000/ or http://127.0.0.1:8000/vi.html. Press Ctrl+C to stop the server. The hosted version only requires a browser.

## Update the site

The ZIP contains the complete static site, including HTML, JavaScript, CSS, data and media. Edit the extracted files and replace the archive on the main branch, keeping index.html at the archive root. The Pages workflow expands the bundle and publishes only the web files.
