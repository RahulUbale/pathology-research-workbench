export interface BoundingBox {
  x: number; // percentage
  y: number; // percentage
  w: number; // percentage
  h: number; // percentage
  label: string;
  type: 'danger' | 'warning' | 'info' | 'success';
}

export interface ROIPin {
  id: string;
  x: number;
  y: number;
  label: string;
  note: string;
  type: 'danger' | 'warning' | 'info' | 'success';
}

export interface AIFindings {
  cellularity: number;
  mitoticRate: string;
  diagnosis: string;
  markers: string;
  details: string;
  boxes: BoundingBox[];
}

export interface PathologyCase {
  id: string;
  patientName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  biopsySite: string;
  stainingType: string;
  status: 'Completed' | 'Analyzing' | 'Pending Review' | 'Draft';
  date: string;
  image: string;
  attendingPathologist: string;
  preScanNotes?: string;
  findings?: AIFindings;
  pins?: ROIPin[];
}
