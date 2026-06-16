# Pathology Research Workbench

The **Pathology Research Workbench** is an Electron-based React desktop application designed for biomedical researchers to analyze digital microscopy slides, manage patient/specimen case records, execute AI-assisted cellular scans (simulating Gemini 3.5 Flash), and output structured diagnostic briefing reports.

---

## System Workflow Diagram

The following diagram illustrates the lifecycle of a specimen slide within the workbench—from initial intake registration to final clinical report export:

```mermaid
graph TD
    A[Specimen Intake Registry] -->|1. Demographics & Staining Protocol| B(Interactive Microscope Viewport)
    B -->|2. High-Magnification Pan & Zoom| C{Gemini 3.5 Flash Pipeline}
    C -->|3a. Visual Scanner Sweep| D[Cellular Segmentation Overlay]
    C -->|3b. Real-Time Terminal Logs| D
    B -->|4. Place Custom Risk Markers| E(Pathologist Attestation & Sign-Off)
    D -->|Verify Detections| E
    E -->|5. Export Research Briefing| F[Standardized PDF Report / Raw Markdown]

    classDef default fill:#111827,stroke:#2d3748,stroke-width:2px,color:#f3f4f6;
    classDef highlight fill:#10b981,stroke:#059669,stroke-width:2px,color:#ffffff;
    classDef warning fill:#111827,stroke:#ef4444,stroke-width:2px,color:#f3f4f6;
    class A,D,F default;
    class B,C highlight;
    class E warning;
```

---

## Core Features & Functionality

### 1. Specimen Intake & Case Registry
* **Purpose**: Tracks patient clinical backgrounds and staining protocols.
* **Functionality**:
  * **Specimen Registry**: Log patient ID, age, sex, biopsy origin, and attending pathologist.
  * **Dye Calibration**: Select the dye staining method (Hematoxylin & Eosin, Immunofluorescence, or Pap cytology) to calibrate the AI processing model.
  * **Intake Notes**: Attach clinical histories, surgical notes, or staging suspicions.
  * **Custom Slide Loading**: Choose pre-loaded mock slide cases or upload local high-resolution tissue scan images.

### 2. Microscope Slide Viewport
* **Purpose**: Replicates a Whole Slide Image (WSI) workstation for tissue examination.
* **Functionality**:
  * **Microscope Navigation**: Drag-to-pan across the slide section and mouse-wheel to zoom in up to **800%** magnification.
  * **Region of Interest (ROI) Pins**: Click directly on tissue regions to place diagnostic flags. Flag colors match risk severity:
    * **Red (High Risk)**: Suspicious cells, atypical mitosis, or margin involvement.
    * **Amber (Borderline)**: Atypical tissue architecture or cellular pleomorphism.
    * **Blue (Observation)**: General markers, protein depositions, or immunofluorescence signals.
    * **Green (Normal)**: Control tissue references.
  * **Annotation Log**: Add custom clinical notes to each dropped pin.

### 3. AI-Assisted Histopathological Scan
* **Purpose**: Simulates automated cell detection and staging.
* **Functionality**:
  * **Active Visual Scanner**: Sweeps a laser grid animation down the active tissue slide.
  * **Typewriter Terminal Logs**: Streams step-by-step pipeline logging (e.g., cell boundary mapping, dye channel balancing) in an diagnostic terminal window.
  * **Cellular Segmentation Bounding Boxes**: Overlays color-coded detection boxes over target cells (e.g. labeling atypical mitosis, nuclear grooves, or protein depositions).

### 4. Structured Report Builder
* **Purpose**: Formats diagnostic findings into professional research briefs.
* **Functionality**:
  * **Live Layout Customization**: Select which sections (demographics tables, slide images, AI segmentations list, and MDL signatures) to include.
  * **Clinical PDF Printing**: Uses custom print-media stylesheets that strip out the sidebar and workbench UI controls, formatting the report into a clean, physical paper design when saved via the browser's printer manager (`window.print()`).
  * **Raw Markdown Export**: Compiles case logs into raw Markdown to copy/paste into medical records or databases.

---

## Technical Stack

- **Frontend Framework**: React 19 + TypeScript + Vite 8
- **Desktop Shell Container**: Electron 42 (configured with custom frameless window windowing controls)
- **Icons**: Lucide React
- **Styling**: Vanilla CSS (modern dark-slate theme with glassmorphic cards and print stylesheets)
- **Packaging Utility**: Electron Packager

---

## Getting Started & Installation

### Prerequisites
Ensure you have [Node.js](https://nodejs.org) (v18+) and npm installed on your system.

### Setup
Clone the repository and install the dependencies:
```bash
git clone https://github.com/RahulUbale/pathology-research-workbench.git
cd pathology-research-workbench
npm install
```

### Development Commands

#### 1. Launch Native Desktop App (Electron)
Automatically spins up Vite, checks local port readiness, and spawns the frameless desktop terminal container:
```bash
npm run electron
```

#### 2. Launch Local Web Preview
Runs the workbench in your default web browser at `http://localhost:5173`:
```bash
npm run dev
```

---

## Packaging a Standalone Executable (EXE)

To bundle the application source code and its static assets into a standalone Windows executable (`.exe`):
```bash
npm run package
```
The compiled setup folder will be generated in `dist-electron/PathologyResearchWorkbench-win32-x64/` containing the standalone `PathologyResearchWorkbench.exe`.
