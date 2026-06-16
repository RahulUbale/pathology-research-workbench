# Pathology Research Workbench

The **Pathology Research Workbench** is an Electron-based React application designed for biomedical researchers to analyze digital microscopy slides, manage patient/specimen case records, run simulated AI-assisted cellular analyses (using Gemini 3.5 Flash), place custom regions of interest (ROI) annotation markers, and generate structured diagnostic reports.

---

## Key Features

1. **Workbench Dashboard**: High-level telemetry of specimen caseloads, recent case registries, and workbench hardware diagnostics (including API connectivity, local databases, and GPU statuses).
2. **Registry specimen Metadata**: A clinical database tracking patient records, tissue biopsy sites, dye/staining protocols, and pathologist notes.
3. **Interactive Microscope Canvas**: An interactive whole-slide visualization module supporting:
   - Smooth mouse-drag panning
   - Mouse-wheel zooming up to 800%
   - Custom coordinate annotation pin-dropping
   - Layer toggles for segmented visual bounding boxes
4. **AI-Assisted Gemini 3.5 Flash Scan**: A simulated high-throughput vision scanning session displaying typewriter logs, laser line overlays, and automated cell segmentations (identifying mitotic figures, neoplastic nuclei, and lymphocytes).
5. **Clinical Report Builder**: An automated generator that organizes structured diagnostic parameters into print-ready layouts (saving as PDF) or copyable raw Markdown briefs.

---

## Technical Stack

- **Frameworks**: React 19 + TypeScript + Vite 8
- **Container**: Electron 42 (configured with custom frameless windows)
- **Styling**: Vanilla CSS (slate-theme dark mode with glassmorphic cards, emerald focus borders, and print-media styles)
- **Icons**: Lucide React
- **Packaging**: Electron Builder (NSIS Windows installers)

---

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org) (v18+) and npm installed on your system.

### Installation
Clone the repository and install the dependencies:
```bash
git clone <repository-url>
cd pathology-research-workbench
npm install
```

### Running the Application

#### 1. Native Desktop Shell (Electron Mode)
Launches the custom frameless desktop workbench wrapper (recommended):
```bash
npm run electron
```

#### 2. Local Browser Mode (Web Preview)
Launches the hot-reloading development server in your web browser at `http://localhost:5173`:
```bash
npm run dev
```

---

## Packaging Standalone Executables (EXE)

To compile the production assets and bundle the application into a standalone Windows installer (EXE):
```bash
npm run package
```
The compiled installer will be saved in the `dist-electron/` directory as `PathologyResearchWorkbench Setup <version>.exe`.
