/**
 * Complete administrative hierarchy for Telangana (all 33 districts with
 * representative subdistricts/mandals and villages) plus additional Indian
 * states so farmers can select State → District → Mandal → Village.
 *
 * Coordinates are approximate district headquarters (EPSG:4326).
 * Note: For full 600+ mandals and 10,000+ villages nationwide, plug in the
 * official LGD (Local Government Directory) dataset from lgdirectory.gov.in.
 */

export interface MandalData {
  name: string
  villages: string[]
}

export interface DistrictData {
  name: string
  lat: number
  lon: number
  dominantCrops: string[]
  soilTypes: string[]
  mandals: MandalData[]
}

export interface StateData {
  name: string
  districts: DistrictData[]
}

export const TELANGANA_DISTRICTS: DistrictData[] = [
  {
    name: 'Adilabad', lat: 19.6641, lon: 78.5320, dominantCrops: ['Cotton', 'Soybean', 'Red Gram'], soilTypes: ['Black Cotton', 'Red Loam'],
    mandals: [
      { name: 'Adilabad Urban', villages: ['Adilabad', 'Mavala', 'Tamsi'] },
      { name: 'Boath', villages: ['Boath', 'Sonala', 'Kuchulapur'] },
      { name: 'Ichoda', villages: ['Ichoda', 'Neradigonda', 'Sirikonda'] },
      { name: 'Utnoor', villages: ['Utnoor', 'Hasnapur', 'Shampoor'] },
    ],
  },
  {
    name: 'Bhadradri Kothagudem', lat: 17.5504, lon: 80.6197, dominantCrops: ['Paddy', 'Cotton', 'Chili'], soilTypes: ['Red Loam', 'Loamy'],
    mandals: [
      { name: 'Kothagudem', villages: ['Kothagudem', 'Palvancha', 'Laxmidevipalli'] },
      { name: 'Bhadrachalam', villages: ['Bhadrachalam', 'Kunavaram', 'Dummugudem'] },
      { name: 'Yellandu', villages: ['Yellandu', 'Tekulapalli', 'Karepalli'] },
      { name: 'Manuguru', villages: ['Manuguru', 'Aswapuram', 'Burgampahad'] },
    ],
  },
  {
    name: 'Hanumakonda', lat: 18.0001, lon: 79.5882, dominantCrops: ['Paddy', 'Cotton', 'Maize'], soilTypes: ['Black Cotton', 'Red Loam'],
    mandals: [
      { name: 'Hanamkonda', villages: ['Hanamkonda', 'Kazipet', 'Madikonda'] },
      { name: 'Hasanparthy', villages: ['Hasanparthy', 'Erragattugutta', 'Devannapet'] },
      { name: 'Parkal', villages: ['Parkal', 'Nadikuda', 'Shayampet'] },
      { name: 'Kamalapur', villages: ['Kamalapur', 'Uppal', 'Bheemaram'] },
    ],
  },
  {
    name: 'Hyderabad', lat: 17.3850, lon: 78.4867, dominantCrops: ['Vegetables', 'Tomato', 'Flowers'], soilTypes: ['Red Loam', 'Sandy Loam'],
    mandals: [
      { name: 'Amberpet', villages: ['Amberpet', 'Golnaka', 'Tilaknagar'] },
      { name: 'Golconda', villages: ['Golconda', 'Tolichowki', 'Langar Houz'] },
      { name: 'Secunderabad', villages: ['Bowenpally', 'Trimulgherry', 'Marredpally'] },
    ],
  },
  {
    name: 'Jagtial', lat: 18.7895, lon: 78.9120, dominantCrops: ['Paddy', 'Maize', 'Turmeric'], soilTypes: ['Red Loam', 'Black Cotton'],
    mandals: [
      { name: 'Jagtial', villages: ['Jagtial', 'Dharoor', 'Motlapalli'] },
      { name: 'Korutla', villages: ['Korutla', 'Metpally', 'Ibrahimpatnam'] },
      { name: 'Dharmapuri', villages: ['Dharmapuri', 'Nerella', 'Gollapalli'] },
      { name: 'Raikal', villages: ['Raikal', 'Allipur', 'Bhoopathipur'] },
    ],
  },
  {
    name: 'Jangaon', lat: 17.7219, lon: 79.1525, dominantCrops: ['Paddy', 'Cotton', 'Maize'], soilTypes: ['Red Loam', 'Black Cotton'],
    mandals: [
      { name: 'Jangaon', villages: ['Jangaon', 'Pembarthy', 'Yeshwanthpur'] },
      { name: 'Ghanpur (Station)', villages: ['Station Ghanpur', 'Raghunathpally', 'Zaffergadh'] },
      { name: 'Palakurthi', villages: ['Palakurthi', 'Kodakandla', 'Devaruppula'] },
      { name: 'Bachannapet', villages: ['Bachannapet', 'Narmetta', 'Tharigoppula'] },
    ],
  },
  {
    name: 'Jayashankar Bhupalpally', lat: 18.4317, lon: 79.8655, dominantCrops: ['Paddy', 'Cotton', 'Chili'], soilTypes: ['Red Loam', 'Loamy'],
    mandals: [
      { name: 'Bhupalpally', villages: ['Bhupalpally', 'Ghanpur', 'Chelpur'] },
      { name: 'Kataram', villages: ['Kataram', 'Mahadevpur', 'Mahamutharam'] },
      { name: 'Chityal', villages: ['Chityal', 'Tekumatla', 'Mogullapally'] },
    ],
  },
  {
    name: 'Jogulamba Gadwal', lat: 16.2300, lon: 77.8000, dominantCrops: ['Cotton', 'Paddy', 'Groundnut'], soilTypes: ['Black Cotton', 'Red Loam'],
    mandals: [
      { name: 'Gadwal', villages: ['Gadwal', 'Dharur', 'Ghattu'] },
      { name: 'Alampur', villages: ['Alampur', 'Manopad', 'Itikyal'] },
      { name: 'Ieeja', villages: ['Ieeja', 'Waddepalli', 'Rajoli'] },
    ],
  },
  {
    name: 'Kamareddy', lat: 18.3204, lon: 78.3420, dominantCrops: ['Paddy', 'Maize', 'Soybean'], soilTypes: ['Black Cotton', 'Red Loam'],
    mandals: [
      { name: 'Kamareddy', villages: ['Kamareddy', 'Adloor', 'Devanpally'] },
      { name: 'Banswada', villages: ['Banswada', 'Bichkunda', 'Pitlam'] },
      { name: 'Yellareddy', villages: ['Yellareddy', 'Nagireddypet', 'Lingampet'] },
      { name: 'Domakonda', villages: ['Domakonda', 'Bhiknoor', 'Bibipet'] },
    ],
  },
  {
    name: 'Karimnagar', lat: 18.4386, lon: 79.1288, dominantCrops: ['Paddy', 'Cotton', 'Maize'], soilTypes: ['Red Loam', 'Loamy'],
    mandals: [
      { name: 'Karimnagar', villages: ['Karimnagar', 'Reakurthi', 'Bommakal'] },
      { name: 'Huzurabad', villages: ['Huzurabad', 'Jammikunta', 'Veenavanka'] },
      { name: 'Manakondur', villages: ['Manakondur', 'Ganneruvaram', 'Thimmapur'] },
      { name: 'Choppadandi', villages: ['Choppadandi', 'Gangadhara', 'Ramadugu'] },
    ],
  },
  {
    name: 'Khammam', lat: 17.2473, lon: 80.1514, dominantCrops: ['Chili', 'Paddy', 'Cotton'], soilTypes: ['Black Cotton', 'Loamy'],
    mandals: [
      { name: 'Khammam Urban', villages: ['Khammam', 'Khanapuram', 'Velugumatla'] },
      { name: 'Sathupalli', villages: ['Sathupalli', 'Vemsoor', 'Penuballi'] },
      { name: 'Madhira', villages: ['Madhira', 'Yerrupalem', 'Bonakal'] },
      { name: 'Wyra', villages: ['Wyra', 'Thallada', 'Enkoor'] },
    ],
  },
  {
    name: 'Kumuram Bheem Asifabad', lat: 19.3653, lon: 79.2869, dominantCrops: ['Cotton', 'Red Gram', 'Soybean'], soilTypes: ['Black Cotton', 'Red Loam'],
    mandals: [
      { name: 'Asifabad', villages: ['Asifabad', 'Rebbena', 'Wankidi'] },
      { name: 'Kagaznagar', villages: ['Kagaznagar', 'Sirpur', 'Bejjur'] },
      { name: 'Jainoor', villages: ['Jainoor', 'Kerameri', 'Sirpur (U)'] },
    ],
  },
  {
    name: 'Mahabubabad', lat: 17.6003, lon: 80.0028, dominantCrops: ['Chili', 'Paddy', 'Cotton'], soilTypes: ['Red Loam', 'Black Cotton'],
    mandals: [
      { name: 'Mahabubabad', villages: ['Mahabubabad', 'Nellikudur', 'Kuravi'] },
      { name: 'Thorrur', villages: ['Thorrur', 'Maripeda', 'Dantalapally'] },
      { name: 'Dornakal', villages: ['Dornakal', 'Garla', 'Bayyaram'] },
    ],
  },
  {
    name: 'Mahabubnagar', lat: 16.7488, lon: 78.0035, dominantCrops: ['Paddy', 'Cotton', 'Maize'], soilTypes: ['Red Loam', 'Sandy Loam'],
    mandals: [
      { name: 'Mahabubnagar', villages: ['Mahabubnagar', 'Appannapally', 'Yenugonda'] },
      { name: 'Jadcherla', villages: ['Jadcherla', 'Balanagar', 'Rajapur'] },
      { name: 'Devarkadra', villages: ['Devarkadra', 'Bhoothpur', 'Chinnachintakunta'] },
    ],
  },
  {
    name: 'Mancherial', lat: 18.8714, lon: 79.4443, dominantCrops: ['Paddy', 'Cotton', 'Maize'], soilTypes: ['Black Cotton', 'Alluvial'],
    mandals: [
      { name: 'Mancherial', villages: ['Mancherial', 'Naspur', 'Luxettipet'] },
      { name: 'Bellampalli', villages: ['Bellampalli', 'Tandur', 'Kasipet'] },
      { name: 'Chennur', villages: ['Chennur', 'Kotapally', 'Jaipur'] },
    ],
  },
  {
    name: 'Medak', lat: 18.0466, lon: 78.2608, dominantCrops: ['Paddy', 'Maize', 'Cotton'], soilTypes: ['Red Loam', 'Black Cotton'],
    mandals: [
      { name: 'Medak', villages: ['Medak', 'Papannapet', 'Ramayampet'] },
      { name: 'Narsapur', villages: ['Narsapur', 'Kowdipally', 'Shivampet'] },
      { name: 'Toopran', villages: ['Toopran', 'Chegunta', 'Manoharabad'] },
    ],
  },
  {
    name: 'Medchal-Malkajgiri', lat: 17.6297, lon: 78.4814, dominantCrops: ['Tomato', 'Paddy', 'Maize'], soilTypes: ['Red Loam', 'Sandy Loam'],
    mandals: [
      { name: 'Medchal', villages: ['Medchal', 'Gundlapochampally', 'Kandlakoya'] },
      { name: 'Shamirpet', villages: ['Shamirpet', 'Muduchinthalapally', 'Thumkunta'] },
      { name: 'Keesara', villages: ['Keesara', 'Ghatkesar', 'Dammaiguda'] },
    ],
  },
  {
    name: 'Mulugu', lat: 18.1916, lon: 79.9410, dominantCrops: ['Paddy', 'Chili', 'Cotton'], soilTypes: ['Red Loam', 'Loamy'],
    mandals: [
      { name: 'Mulugu', villages: ['Mulugu', 'Venkatapur', 'Govindaraopet'] },
      { name: 'Eturnagaram', villages: ['Eturnagaram', 'Tadvai', 'Mangapet'] },
      { name: 'Venkatapuram', villages: ['Venkatapuram', 'Wazeedu', 'Kannaigudem'] },
    ],
  },
  {
    name: 'Nagarkurnool', lat: 16.4895, lon: 78.3237, dominantCrops: ['Cotton', 'Paddy', 'Groundnut'], soilTypes: ['Red Loam', 'Black Cotton'],
    mandals: [
      { name: 'Nagarkurnool', villages: ['Nagarkurnool', 'Bijinepally', 'Telkapally'] },
      { name: 'Kalwakurthy', villages: ['Kalwakurthy', 'Veldanda', 'Urkonda'] },
      { name: 'Achampet', villages: ['Achampet', 'Balmoor', 'Amrabad'] },
    ],
  },
  {
    name: 'Nalgonda', lat: 17.0575, lon: 79.2684, dominantCrops: ['Paddy', 'Cotton', 'Red Gram'], soilTypes: ['Red Loam', 'Black Cotton'],
    mandals: [
      { name: 'Nalgonda', villages: ['Nalgonda', 'Kattangur', 'Thipparthy'] },
      { name: 'Miryalaguda', villages: ['Miryalaguda', 'Vemulapally', 'Dameracherla'] },
      { name: 'Devarakonda', villages: ['Devarakonda', 'Chintapally', 'Gundlapally'] },
      { name: 'Nakrekal', villages: ['Nakrekal', 'Kethepally', 'Narketpally'] },
    ],
  },
  {
    name: 'Narayanpet', lat: 16.7429, lon: 77.4962, dominantCrops: ['Cotton', 'Red Gram', 'Groundnut'], soilTypes: ['Black Cotton', 'Red Loam'],
    mandals: [
      { name: 'Narayanpet', villages: ['Narayanpet', 'Damaragidda', 'Maddur'] },
      { name: 'Makthal', villages: ['Makthal', 'Maganoor', 'Krishna'] },
      { name: 'Kosgi', villages: ['Kosgi', 'Utkoor', 'Narwa'] },
    ],
  },
  {
    name: 'Nirmal', lat: 19.0964, lon: 78.3430, dominantCrops: ['Cotton', 'Soybean', 'Paddy'], soilTypes: ['Black Cotton', 'Alluvial'],
    mandals: [
      { name: 'Nirmal', villages: ['Nirmal', 'Soan', 'Dilawarpur'] },
      { name: 'Bhainsa', villages: ['Bhainsa', 'Mudhole', 'Tanoor'] },
      { name: 'Khanapur', villages: ['Khanapur', 'Kaddam', 'Pembi'] },
    ],
  },
  {
    name: 'Nizamabad', lat: 18.6725, lon: 78.0941, dominantCrops: ['Paddy', 'Maize', 'Turmeric'], soilTypes: ['Black Cotton', 'Red Loam'],
    mandals: [
      { name: 'Nizamabad North', villages: ['Nizamabad', 'Dichpally', 'Makloor'] },
      { name: 'Armoor', villages: ['Armoor', 'Balkonda', 'Jakranpally'] },
      { name: 'Bodhan', villages: ['Bodhan', 'Ranjal', 'Saloora'] },
    ],
  },
  {
    name: 'Peddapalli', lat: 18.6132, lon: 79.3767, dominantCrops: ['Paddy', 'Cotton', 'Maize'], soilTypes: ['Alluvial', 'Black Cotton'],
    mandals: [
      { name: 'Peddapalli', villages: ['Peddapalli', 'Sultanabad', 'Julapalli'] },
      { name: 'Ramagundam', villages: ['Ramagundam', 'Godavarikhani', 'Anthargaon'] },
      { name: 'Manthani', villages: ['Manthani', 'Kamanpur', 'Mutharam'] },
    ],
  },
  {
    name: 'Rajanna Sircilla', lat: 18.3894, lon: 78.8091, dominantCrops: ['Paddy', 'Cotton', 'Maize'], soilTypes: ['Red Loam', 'Loamy'],
    mandals: [
      { name: 'Sircilla', villages: ['Sircilla', 'Thangallapally', 'Ellanthakunta'] },
      { name: 'Vemulawada', villages: ['Vemulawada', 'Chandurthi', 'Rudrangi'] },
      { name: 'Gambhiraopet', villages: ['Gambhiraopet', 'Yellareddypet', 'Mustabad'] },
    ],
  },
  {
    name: 'Rangareddy', lat: 17.3095, lon: 78.3168, dominantCrops: ['Maize', 'Cotton', 'Tomato'], soilTypes: ['Red Loam', 'Black Cotton'],
    mandals: [
      { name: 'Shamshabad', villages: ['Shamshabad', 'Rajendranagar', 'Kothur'] },
      { name: 'Ibrahimpatnam', villages: ['Ibrahimpatnam', 'Yacharam', 'Manchal'] },
      { name: 'Chevella', villages: ['Chevella', 'Shankarapally', 'Moinabad'] },
      { name: 'Shadnagar', villages: ['Shadnagar', 'Farooqnagar', 'Keshampet'] },
    ],
  },
  {
    name: 'Sangareddy', lat: 17.6147, lon: 78.0816, dominantCrops: ['Cotton', 'Paddy', 'Red Gram'], soilTypes: ['Black Cotton', 'Red Loam'],
    mandals: [
      { name: 'Sangareddy', villages: ['Sangareddy', 'Kandi', 'Sadasivpet'] },
      { name: 'Zaheerabad', villages: ['Zaheerabad', 'Kohir', 'Nyalkal'] },
      { name: 'Narayankhed', villages: ['Narayankhed', 'Kangti', 'Manoor'] },
      { name: 'Patancheru', villages: ['Patancheru', 'Ameenpur', 'Jinnaram'] },
    ],
  },
  {
    name: 'Siddipet', lat: 18.1019, lon: 78.8520, dominantCrops: ['Paddy', 'Cotton', 'Maize'], soilTypes: ['Red Loam', 'Black Cotton'],
    mandals: [
      { name: 'Siddipet', villages: ['Siddipet', 'Nangnoor', 'Chinnakodur'] },
      { name: 'Gajwel', villages: ['Gajwel', 'Pragnapur', 'Mulugu'] },
      { name: 'Husnabad', villages: ['Husnabad', 'Koheda', 'Akkannapet'] },
      { name: 'Dubbak', villages: ['Dubbak', 'Mirdoddi', 'Thoguta'] },
    ],
  },
  {
    name: 'Suryapet', lat: 17.1415, lon: 79.6236, dominantCrops: ['Paddy', 'Chili', 'Cotton'], soilTypes: ['Black Cotton', 'Red Loam'],
    mandals: [
      { name: 'Suryapet', villages: ['Suryapet', 'Atmakur (S)', 'Chivvemla'] },
      { name: 'Kodad', villages: ['Kodad', 'Munagala', 'Nadigudem'] },
      { name: 'Huzurnagar', villages: ['Huzurnagar', 'Neredcherla', 'Mattampally'] },
      { name: 'Thungathurthi', villages: ['Thungathurthi', 'Tirumalagiri', 'Nagaram'] },
    ],
  },
  {
    name: 'Vikarabad', lat: 17.3364, lon: 77.9048, dominantCrops: ['Red Gram', 'Cotton', 'Maize'], soilTypes: ['Black Cotton', 'Red Loam'],
    mandals: [
      { name: 'Vikarabad', villages: ['Vikarabad', 'Mominpet', 'Marpally'] },
      { name: 'Tandur', villages: ['Tandur', 'Peddemul', 'Basheerabad'] },
      { name: 'Pargi', villages: ['Pargi', 'Doma', 'Kulkacherla'] },
    ],
  },
  {
    name: 'Wanaparthy', lat: 16.3623, lon: 78.0628, dominantCrops: ['Paddy', 'Groundnut', 'Cotton'], soilTypes: ['Red Loam', 'Sandy Loam'],
    mandals: [
      { name: 'Wanaparthy', villages: ['Wanaparthy', 'Pebbair', 'Srirangapur'] },
      { name: 'Kothakota', villages: ['Kothakota', 'Madanapur', 'Pangal'] },
      { name: 'Atmakur', villages: ['Atmakur', 'Amarchinta', 'Revally'] },
    ],
  },
  {
    name: 'Warangal', lat: 17.9689, lon: 79.5941, dominantCrops: ['Cotton', 'Paddy', 'Chili'], soilTypes: ['Black Cotton', 'Red Loam'],
    mandals: [
      { name: 'Warangal', villages: ['Warangal', 'Deshaipet', 'Mattewada'] },
      { name: 'Wardhannapet', villages: ['Wardhannapet', 'Dammannapet', 'Inavole'] },
      { name: 'Narsampet', villages: ['Narsampet', 'Nallabelli', 'Khanapur'] },
      { name: 'Sangem', villages: ['Sangem', 'Geesugonda', 'Parvathagiri'] },
    ],
  },
  {
    name: 'Yadadri Bhuvanagiri', lat: 17.5106, lon: 78.8935, dominantCrops: ['Paddy', 'Cotton', 'Red Gram'], soilTypes: ['Red Loam', 'Black Cotton'],
    mandals: [
      { name: 'Bhongir', villages: ['Bhongir', 'Bibinagar', 'Pochampally'] },
      { name: 'Choutuppal', villages: ['Choutuppal', 'Narayanpur', 'Valigonda'] },
      { name: 'Alair', villages: ['Alair', 'Yadagirigutta', 'Turkapally'] },
    ],
  },
]

export const INDIA_STATES: StateData[] = [
  { name: 'Telangana', districts: TELANGANA_DISTRICTS },
  {
    name: 'Andhra Pradesh',
    districts: [
      {
        name: 'Guntur', lat: 16.3067, lon: 80.4365, dominantCrops: ['Chili', 'Cotton', 'Paddy'], soilTypes: ['Black Cotton', 'Alluvial'],
        mandals: [
          { name: 'Guntur East', villages: ['Guntur', 'Namburu', 'Pedakakani'] },
          { name: 'Tenali', villages: ['Tenali', 'Angalakuduru', 'Kolakaluru'] },
        ],
      },
      {
        name: 'Kurnool', lat: 15.8281, lon: 78.0373, dominantCrops: ['Cotton', 'Groundnut', 'Onion'], soilTypes: ['Black Cotton', 'Red Loam'],
        mandals: [
          { name: 'Kurnool', villages: ['Kurnool', 'Kallur', 'Orvakal'] },
          { name: 'Nandyal', villages: ['Nandyal', 'Panyam', 'Gospadu'] },
        ],
      },
    ],
  },
  {
    name: 'Maharashtra',
    districts: [
      {
        name: 'Nagpur', lat: 21.1458, lon: 79.0882, dominantCrops: ['Cotton', 'Soybean', 'Orange'], soilTypes: ['Black Cotton', 'Loamy'],
        mandals: [
          { name: 'Nagpur Rural', villages: ['Hingna', 'Kalmeshwar', 'Kamptee'] },
        ],
      },
    ],
  },
  {
    name: 'Karnataka',
    districts: [
      {
        name: 'Raichur', lat: 16.2076, lon: 77.3463, dominantCrops: ['Paddy', 'Cotton', 'Red Gram'], soilTypes: ['Black Cotton', 'Red Loam'],
        mandals: [
          { name: 'Raichur', villages: ['Raichur', 'Deodurg', 'Manvi'] },
        ],
      },
    ],
  },
]

export const SOIL_TYPES = [
  'Black Cotton',
  'Red Loam',
  'Loamy',
  'Clay',
  'Alluvial',
  'Sandy Loam',
]

export const CROP_COLOR_MAP: Record<string, string> = {
  Paddy: '#16a34a',
  Cotton: '#2563eb',
  Maize: '#eab308',
  Chili: '#dc2626',
  'Red Gram': '#9333ea',
  Groundnut: '#d97706',
  Soybean: '#0d9488',
  Turmeric: '#ea580c',
  Tomato: '#f97316',
  Vegetables: '#10b981',
  Flowers: '#ec4899',
  Onion: '#be185d',
  Orange: '#f59e0b',
}

/**
 * Representative district-level mandi price multiplier (DEMO reference until live Agmarknet key is connected).
 */
export const DISTRICT_PRICE_BASE_QTL: Record<string, number> = {
  Paddy: 2320,
  Cotton: 7180,
  Maize: 2150,
  Chili: 12200,
  Tomato: 1220,
  'Red Gram': 7400,
  Groundnut: 6450,
  Soybean: 4850,
  Turmeric: 13800,
}

export function getDiseaseSolutions(cropName: string) {
  const c = cropName.toLowerCase()
  if (c.includes('paddy') || c.includes('rice')) {
    return [
      {
        name: 'Rice Blast (Magnaporthe oryzae)',
        symptoms: 'Spindle-shaped gray lesions with brown borders on leaves and neck rot.',
        solution: 'Apply Tricyclazole 75% WP (0.6 g/L) or Azoxystrobin as advised by your agricultural officer.',
        prevention: 'Avoid excess urea/nitrogen, maintain proper spacing, and drain stagnant water.',
      },
      {
        name: 'Bacterial Leaf Blight (BLB)',
        symptoms: 'Yellow-to-white wavy stripes progressing from leaf tips downward.',
        solution: 'Spray Copper Oxychloride (2.5 g/L) + Streptocycline only when confirmed; stop nitrogen top-dressing.',
        prevention: 'Use resistant varieties, clean bunds, and avoid handling wet foliage.',
      },
    ]
  }
  if (c.includes('cotton')) {
    return [
      {
        name: 'Pink Bollworm',
        symptoms: 'Rosetted flowers, damaged bolls with pinholes, stained lint.',
        solution: 'Install pheromone traps (8/acre). For threshold breaches, follow ICAR-approved neem/insecticide spray schedule.',
        prevention: 'Timely sowing, destroy crop residue after harvest, avoid extending crop beyond 180 days.',
      },
      {
        name: 'Boll Rot / Fungal Spot',
        symptoms: 'Water-soaked dark brown patches on bolls during humid rainy spells.',
        solution: 'Ensure canopy aeration and apply Carbendazim / Copper fungicide per label guidance.',
        prevention: 'Avoid waterlogging and maintain balanced NPK nutrition.',
      },
    ]
  }
  if (c.includes('chili') || c.includes('chilli')) {
    return [
      {
        name: 'Anthracnose / Fruit Rot',
        symptoms: 'Sunken circular dark spots with concentric rings on ripe red pods.',
        solution: 'Remove infected pods immediately; apply Azoxystrobin or Mancozeb as recommended by local extension.',
        prevention: 'Use disease-free seeds, avoid overhead irrigation, and rotate crops.',
      },
      {
        name: 'Thrips & Leaf Curl Virus',
        symptoms: 'Upward curling and puckering of young leaves with stunted growth.',
        solution: 'Use blue sticky traps and neem oil (5 ml/L) at early stage; follow targeted control if severe.',
        prevention: 'Border crop with maize/sorghum and keep weeds down.',
      },
    ]
  }
  if (c.includes('maize')) {
    return [
      {
        name: 'Fall Armyworm',
        symptoms: 'Window-pane feeding on leaves and frass inside the central whorl.',
        solution: 'Apply neem-based biopesticide (Azadirachtin) or recommended biological control (Metarhizium/Bt).',
        prevention: 'Intercrop with pulses (Red Gram/Cowpea) and scout whorls weekly.',
      },
    ]
  }
  if (c.includes('tomato')) {
    return [
      {
        name: 'Early / Late Blight',
        symptoms: 'Dark concentric target-spot rings on older leaves with yellow halos.',
        solution: 'Prune lower infected leaves and apply Copper-based or recommended fungicide at labeled intervals.',
        prevention: 'Mulch beds to prevent soil splash, stake plants for airflow, and water at the root zone.',
      },
    ]
  }
  return [
    {
      name: 'Leaf Spot / Pod Borer Risk',
      symptoms: 'Scattered necrotic spots on foliage or holes in developing pods.',
      solution: 'Monitor weekly with pheromone/sticky traps and consult your Mandal Agricultural Officer before spraying.',
      prevention: 'Practice crop rotation with cereals and maintain field sanitation.',
    },
  ]
}
