-- Sample projects for IGNITE 2027 testing (optional)
INSERT INTO public.projects (
  project_code, project_name, team_name, college_name, department, category,
  short_description, problem_statement, proposed_solution,
  image_url, approval_status, is_active
) VALUES
(
  'IGN-001',
  'AgriSense AI – Smart Crop Disease Detector',
  'Team GreenPulse',
  'G. Pulla Reddy Engineering College',
  'CSE (AI & ML)',
  'AI & Machine Learning',
  'Edge-AI mobile assistant that detects paddy and cotton leaf diseases offline in under 2 seconds.',
  'Smallholder farmers in Kurnool and surrounding districts lose up to 30% of yield due to delayed identification of crop diseases.',
  'A lightweight quantized vision model running on low-end Android phones with Telugu & English voice guidance.',
  'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1000&q=80',
  'approved',
  TRUE
),
(
  'IGN-002',
  'SolarGrid Micro-Inverter',
  'VoltCrafters',
  'G. Pulla Reddy Engineering College',
  'EEE',
  'CleanTech & Energy',
  'Modular high-efficiency DC-AC micro-inverter designed for rural microgrids.',
  'Conventional string inverters suffer severe efficiency drops when partial shading occurs on rooftop solar panels.',
  'Panel-level MPPT with bidirectional telemetry and fault isolation.',
  'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1000&q=80',
  'approved',
  TRUE
),
(
  'IGN-003',
  'MediTrack Rural Cold-Chain',
  'BioShield',
  'RGMCET Nandyal',
  'ECE',
  'HealthTech & IoT',
  'LoRaWAN-enabled vaccine carrier monitor with predictive thermal breach alerts.',
  'Rural primary health centres face vaccine spoilage due to unmonitored power outages.',
  'Low-power IoT node with 14-day battery backup and automated SMS alerts to district health officers.',
  'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80',
  'approved',
  TRUE
)
ON CONFLICT (project_code) DO NOTHING;
