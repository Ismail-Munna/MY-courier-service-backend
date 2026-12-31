// import { prisma, Role } from "../lib/prisma";
// import config from "../config";
// import bcrypt from "bcryptjs";

// export const seedAdmin = async() => {

//     try {
//         const isAdminExist = await prisma.user.findFirst({
//             where : {
//                 role : Role.ADMIN
//             }
        
//         });
//         if(isAdminExist){
//             console.log("Super Admin Already Exists");
//             return;
       
//         }

//         const name =  config.admin_name

//         const email  = config.admin_email

//         const password = config.admin_password

//         if(!name || !email || !password){
//             throw new Error("Admin Name, Email, Password Missing In Env File")
//         }

//         const hashedPassword = await bcrypt.hash(password, Number(config.bcrypt_salt_rounds))

//         const admin = await prisma.user.create({
//             data : {
//                 name,
//                 email,
//                 role : Role.ADMIN,
//                 password:hashedPassword,
//                 needPasswordChange:false,
//                 emailVerified : true
//             }
//         })

//         console.log("Admin Created :" , admin)
        
//     } catch (error) {

//         console.log("Error Seeding Super Admin : ", error);



//         await prisma.user.delete({
//             where : {
//                 email : config.admin_email
//             }
//         })
        
//     }

// }


import { Role } from "@prisma/client";
import config from "../config";
import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";

export interface ISeedHub {
  name: string;
  code: string;
  address: string;
  zone: string;
  contactNo: string;
  latitude: number;
  longitude: number;
}

export const initialHubsData: ISeedHub[] = [
     {
    name: "Uttara Central Hub",
    code: "HUB-DHA-01",
    address: "House 14, Road 7, Sector 4, Uttara, Dhaka-1230",
    zone: "Dhaka Metro",
    contactNo: "+8801711000101",
    latitude: 23.8759,
    longitude: 90.3795,
  },
  {
    name: "Mirpur 10 Hub",
    code: "HUB-DHA-02",
    address: "Plot 22, Block C, Section 10, Mirpur, Dhaka-1216",
    zone: "Dhaka Metro",
    contactNo: "+8801711000102",
    latitude: 23.8069,
    longitude: 90.3687,
  },
  {
    name: "Dhanmondi Hub",
    code: "HUB-DHA-03",
    address: "House 32, Road 27, Dhanmondi, Dhaka-1209",
    zone: "Dhaka Metro",
    contactNo: "+8801711000103",
    latitude: 23.7461,
    longitude: 90.3742,
  },
  {
    name: "Gulshan Banani Hub",
    code: "HUB-DHA-04",
    address: "House 45, Road 11, Banani, Dhaka-1213",
    zone: "Dhaka Metro",
    contactNo: "+8801711000104",
    latitude: 23.794,
    longitude: 90.4043,
  },
  {
    name: "Motijheel Commercial Hub",
    code: "HUB-DHA-05",
    address: "88/A Toyenbee Circular Road, Motijheel, Dhaka-1000",
    zone: "Dhaka Metro",
    contactNo: "+8801711000105",
    latitude: 23.733,
    longitude: 90.4172,
  },
  {
    name: "Mohammadpur Hub",
    code: "HUB-DHA-06",
    address: "House 19, Tajmahal Road, Mohammadpur, Dhaka-1207",
    zone: "Dhaka Metro",
    contactNo: "+8801711000106",
    latitude: 23.7658,
    longitude: 90.3584,
  },
  {
    name: "Badda Rampura Hub",
    code: "HUB-DHA-07",
    address: "Cha-92/1, Pragati Sarani, North Badda, Dhaka-1212",
    zone: "Dhaka Metro",
    contactNo: "+8801711000107",
    latitude: 23.7805,
    longitude: 90.4267,
  },
  {
    name: "Jatrabari Demra Hub",
    code: "HUB-DHA-08",
    address: "124 Shaheed Faruk Road, North Jatrabari, Dhaka-1204",
    zone: "Dhaka Metro",
    contactNo: "+8801711000108",
    latitude: 23.7104,
    longitude: 90.4348,
  },
  {
    name: "Tejgaon Industrial Hub",
    code: "HUB-DHA-09",
    address: "210/B Tejgaon I/A, Gulshan Link Road, Dhaka-1208",
    zone: "Dhaka Metro",
    contactNo: "+8801711000109",
    latitude: 23.7689,
    longitude: 90.4041,
  },
  {
    name: "Savar EPZ Hub",
    code: "HUB-DHA-10",
    address: "Nabinagar-Chandra Highway, Baipail, Savar, Dhaka-1340",
    zone: "Dhaka Metro",
    contactNo: "+8801711000110",
    latitude: 23.9475,
    longitude: 90.2672,
  },
  {
    name: "Gazipur Chowrasta Hub",
    code: "HUB-GAZ-01",
    address: "Dhaka-Mymensingh Highway, Chandana Chowrasta, Gazipur-1702",
    zone: "Dhaka Division",
    contactNo: "+8801711000201",
    latitude: 23.9896,
    longitude: 90.3814,
  },
  {
    name: "Narayanganj Chashara Hub",
    code: "HUB-NAR-01",
    address: "BB Road, Chashara Commercial Area, Narayanganj-1400",
    zone: "Dhaka Division",
    contactNo: "+8801711000202",
    latitude: 23.6238,
    longitude: 90.5,
  },
  {
    name: "Tangail Sadar Hub",
    code: "HUB-TAN-01",
    address: "Main Road, Nirala More, Tangail-1900",
    zone: "Dhaka Division",
    contactNo: "+8801711000203",
    latitude: 24.2513,
    longitude: 89.9167,
  },
  {
    name: "Narsingdi Velanagar Hub",
    code: "HUB-NRS-01",
    address: "Dhaka-Sylhet Highway, Velanagar, Narsingdi-1600",
    zone: "Dhaka Division",
    contactNo: "+8801711000204",
    latitude: 23.9322,
    longitude: 90.7154,
  },
  {
    name: "Faridpur Goalchamot Hub",
    code: "HUB-FAR-01",
    address: "Goalchamot Bus Stand Road, Faridpur-7800",
    zone: "Dhaka Division",
    contactNo: "+8801711000205",
    latitude: 23.6071,
    longitude: 89.8429,
  },
  {
    name: "Manikganj Bus Stand Hub",
    code: "HUB-MAN-01",
    address: "Shaheed Rafiq Sarak, Manikganj-1800",
    zone: "Dhaka Division",
    contactNo: "+8801711000206",
    latitude: 23.8644,
    longitude: 90.0047,
  },
  {
    name: "Munshiganj Sadar Hub",
    code: "HUB-MUN-01",
    address: "Kachari Bazar Road, Munshiganj-1500",
    zone: "Dhaka Division",
    contactNo: "+8801711000207",
    latitude: 23.5422,
    longitude: 90.5305,
  },
  {
    name: "Kishoreganj Station Road Hub",
    code: "HUB-KIS-01",
    address: "Station Road, Rathkhola, Kishoreganj-2300",
    zone: "Dhaka Division",
    contactNo: "+8801711000208",
    latitude: 24.4449,
    longitude: 90.7766,
  },
  {
    name: "Gopalganj Launch Ghat Hub",
    code: "HUB-GOP-01",
    address: "Bangabandhu Sarak, Post Office More, Gopalganj-8100",
    zone: "Dhaka Division",
    contactNo: "+8801711000209",
    latitude: 23.0051,
    longitude: 89.8266,
  },
  {
    name: "Madaripur Puran Bazar Hub",
    code: "HUB-MAD-01",
    address: "Main Road, Puran Bazar, Madaripur-7900",
    zone: "Dhaka Division",
    contactNo: "+8801711000210",
    latitude: 23.1641,
    longitude: 90.1897,
  },
  {
    name: "Agrabad Commercial Hub",
    code: "HUB-CTG-01",
    address: "Sk. Mujib Road, Agrabad C/A, Chattogram-4100",
    zone: "Chattogram Division",
    contactNo: "+8801711000301",
    latitude: 22.3261,
    longitude: 91.8123,
  },
  {
    name: "GEC Nasirabad Hub",
    code: "HUB-CTG-02",
    address: "CDA Avenue, GEC Circle, Nasirabad, Chattogram-4000",
    zone: "Chattogram Division",
    contactNo: "+8801711000302",
    latitude: 22.359,
    longitude: 91.8215,
  },
  {
    name: "Cumilla Kandirpar Hub",
    code: "HUB-CUM-01",
    address: "Laksam Road, Kandirpar, Cumilla-3500",
    zone: "Chattogram Division",
    contactNo: "+8801711000303",
    latitude: 23.4607,
    longitude: 91.1809,
  },
  {
    name: "Feni Trunk Road Hub",
    code: "HUB-FEN-01",
    address: "SSK Road, Mohipal, Feni-3900",
    zone: "Chattogram Division",
    contactNo: "+8801711000304",
    latitude: 23.0159,
    longitude: 91.3976,
  },
  {
    name: "Noakhali Maijdee Hub",
    code: "HUB-NOA-01",
    address: "Main Road, Maijdee Court, Noakhali-3800",
    zone: "Chattogram Division",
    contactNo: "+8801711000305",
    latitude: 22.8696,
    longitude: 91.0994,
  },
  {
    name: "Brahmanbaria T.A. Road Hub",
    code: "HUB-BRA-01",
    address: "T.A. Road, Masjid Para, Brahmanbaria-3400",
    zone: "Chattogram Division",
    contactNo: "+8801711000306",
    latitude: 23.9571,
    longitude: 91.1119,
  },
  {
    name: "Cox's Bazar Kalatoli Hub",
    code: "HUB-COX-01",
    address: "Main Road, Bazarghata, Cox's Bazar-4700",
    zone: "Chattogram Division",
    contactNo: "+8801711000307",
    latitude: 21.4272,
    longitude: 92.0058,
  },
  {
    name: "Chandpur Kalibari Hub",
    code: "HUB-CHA-01",
    address: "Comilla Road, Kalibari More, Chandpur-3600",
    zone: "Chattogram Division",
    contactNo: "+8801711000308",
    latitude: 23.2333,
    longitude: 90.6713,
  },
  {
    name: "Lakshmipur Jhumur Hub",
    code: "HUB-LAK-01",
    address: "Dhaka-Raipur Highway, Jhumur Cinema Hall More, Lakshmipur-3700",
    zone: "Chattogram Division",
    contactNo: "+8801711000309",
    latitude: 22.9447,
    longitude: 90.8282,
  },
  {
    name: "Khulna Shib Bari Hub",
    code: "HUB-KHU-01",
    address: "KDA Avenue, Shib Bari Circle, Khulna-9100",
    zone: "Khulna Division",
    contactNo: "+8801711000401",
    latitude: 22.82,
    longitude: 89.5539,
  },
  {
    name: "Bagerhat Sadar Hub",
    code: "HUB-BAG-01",
    address: "Khulna-Bagerhat Highway, Dashani More, Bagerhat-9300",
    zone: "Khulna Division",
    contactNo: "+8801711000402",
    latitude: 22.6555,
    longitude: 89.7942,
  },
  {
    name: "Jashore Monihar Hub",
    code: "HUB-JAS-01",
    address: "R.N. Road, Monihar Bus Stand, Jashore-7400",
    zone: "Khulna Division",
    contactNo: "+8801711000403",
    latitude: 23.1664,
    longitude: 89.2081,
  },
  {
    name: "Kushtia Majampur Hub",
    code: "HUB-KUS-01",
    address: "N.S. Road, Majampur Gate, Kushtia-7000",
    zone: "Khulna Division",
    contactNo: "+8801711000404",
    latitude: 23.9013,
    longitude: 89.1204,
  },
  {
    name: "Satkhira Sultanpur Hub",
    code: "HUB-SAT-01",
    address: "Kaliganj Road, Pakapool More, Satkhira-9400",
    zone: "Khulna Division",
    contactNo: "+8801711000405",
    latitude: 22.7185,
    longitude: 89.0705,
  },
  {
    name: "Jhenaidah Post Office Hub",
    code: "HUB-JHE-01",
    address: "Sher-e-Bangla Sarak, Post Office More, Jhenaidah-7300",
    zone: "Khulna Division",
    contactNo: "+8801711000406",
    latitude: 23.545,
    longitude: 89.1726,
  },
  {
    name: "Chuadanga Boro Bazar Hub",
    code: "HUB-CHU-01",
    address: "Station Road, Boro Bazar, Chuadanga-7200",
    zone: "Khulna Division",
    contactNo: "+8801711000407",
    latitude: 23.6401,
    longitude: 88.8418,
  },
  {
    name: "Magura Bhaina More Hub",
    code: "HUB-MAG-01",
    address: "Dhaka-Khulna Highway, Bhaina More, Magura-7600",
    zone: "Khulna Division",
    contactNo: "+8801711000408",
    latitude: 23.4873,
    longitude: 89.4199,
  },
  {
    name: "Rajshahi Shaheb Bazar Hub",
    code: "HUB-RAJ-01",
    address: "Zero Point, Shaheb Bazar, Boalia, Rajshahi-6100",
    zone: "Rajshahi Division",
    contactNo: "+8801711000501",
    latitude: 24.3636,
    longitude: 88.6241,
  },
  {
    name: "Bogura Satmatha Hub",
    code: "HUB-BOG-01",
    address: "Sherpur Road, Satmatha, Bogura-5800",
    zone: "Rajshahi Division",
    contactNo: "+8801711000502",
    latitude: 24.8481,
    longitude: 89.373,
  },
  {
    name: "Pabna Abdul Hamid Road Hub",
    code: "HUB-PAB-01",
    address: "Abdul Hamid Road, Traffic More, Pabna-6600",
    zone: "Rajshahi Division",
    contactNo: "+8801711000503",
    latitude: 24.0063,
    longitude: 89.2372,
  },
  {
    name: "Sirajganj Bazar Station Hub",
    code: "HUB-SIR-01",
    address: "S.S. Road, Bazar Station, Sirajganj-6700",
    zone: "Rajshahi Division",
    contactNo: "+8801711000504",
    latitude: 24.4534,
    longitude: 89.7007,
  },
  {
    name: "Natore Kanaikhali Hub",
    code: "HUB-NAT-01",
    address: "Dhaka-Rajshahi Highway, Kanaikhali, Natore-6400",
    zone: "Rajshahi Division",
    contactNo: "+8801711000505",
    latitude: 24.4206,
    longitude: 89.0003,
  },
  {
    name: "Naogaon Mukti More Hub",
    code: "HUB-NAO-01",
    address: "Main Road, Baludanga Bus Stand, Naogaon-6500",
    zone: "Rajshahi Division",
    contactNo: "+8801711000506",
    latitude: 24.7936,
    longitude: 88.9318,
  },
  {
    name: "Chapainawabganj Bishwaroad Hub",
    code: "HUB-CHP-01",
    address: "Bishwaroad More, Chapainawabganj-6300",
    zone: "Rajshahi Division",
    contactNo: "+8801711000507",
    latitude: 24.5965,
    longitude: 88.2775,
  },
  {
    name: "Joypurhat Pachbibi Road Hub",
    code: "HUB-JOY-01",
    address: "Main Road, Zero Point, Joypurhat-5900",
    zone: "Rajshahi Division",
    contactNo: "+8801711000508",
    latitude: 25.0968,
    longitude: 89.0227,
  },
  {
    name: "Rangpur Jahaj Company Hub",
    code: "HUB-RAN-01",
    address: "Station Road, Jahaj Company More, Rangpur-5400",
    zone: "Rangpur Division",
    contactNo: "+8801711000601",
    latitude: 25.7439,
    longitude: 89.2752,
  },
  {
    name: "Dinajpur Modern More Hub",
    code: "HUB-DIN-01",
    address: "Goneshtola, Modern More, Dinajpur-5200",
    zone: "Rangpur Division",
    contactNo: "+8801711000602",
    latitude: 25.6217,
    longitude: 88.6354,
  },
  {
    name: "Saidpur Nilphamari Hub",
    code: "HUB-SAI-01",
    address: "Bangabandhu Sarak, Saidpur Plaza, Nilphamari-5310",
    zone: "Rangpur Division",
    contactNo: "+8801711000603",
    latitude: 25.7785,
    longitude: 88.8974,
  },
  {
    name: "Kurigram Shapla Chattar Hub",
    code: "HUB-KUR-01",
    address: "R.K. Road, Shapla Chattar, Kurigram-5600",
    zone: "Rangpur Division",
    contactNo: "+8801711000604",
    latitude: 25.8054,
    longitude: 89.6362,
  },
  {
    name: "Gaibandha DB Road Hub",
    code: "HUB-GAI-01",
    address: "DB Road, Asaduzzaman Market, Gaibandha-5700",
    zone: "Rangpur Division",
    contactNo: "+8801711000605",
    latitude: 25.3287,
    longitude: 89.5281,
  },
  {
    name: "Thakurgaon Chowrasta Hub",
    code: "HUB-THA-01",
    address: "Bangabandhu Sarak, Old Bus Stand, Thakurgaon-5100",
    zone: "Rangpur Division",
    contactNo: "+8801711000606",
    latitude: 26.0337,
    longitude: 88.4617,
  },
  {
    name: "Sylhet Zindabazar Hub",
    code: "HUB-SYL-01",
    address: "24/A Mirboxtula Road, Zindabazar, Sylhet-3100",
    zone: "Sylhet Division",
    contactNo: "+8801711000701",
    latitude: 24.8949,
    longitude: 91.8687,
  },
  {
    name: "Moulvibazar Court Road Hub",
    code: "HUB-MOU-01",
    address: "Court Road, Chowmuhana, Moulvibazar-3200",
    zone: "Sylhet Division",
    contactNo: "+8801711000702",
    latitude: 24.4829,
    longitude: 91.7774,
  },
  {
    name: "Habiganj Shayestaganj Hub",
    code: "HUB-HAB-01",
    address: "Town Hall Road, Commercial Area, Habiganj-3300",
    zone: "Sylhet Division",
    contactNo: "+8801711000703",
    latitude: 24.3749,
    longitude: 91.4155,
  },
  {
    name: "Sunamganj Traffic Point Hub",
    code: "HUB-SUN-01",
    address: "Old Bus Stand, Traffic Point, Sunamganj-3000",
    zone: "Sylhet Division",
    contactNo: "+8801711000704",
    latitude: 25.0658,
    longitude: 91.395,
  },
  {
    name: "Barishal Nathullabad Hub",
    code: "HUB-BAR-01",
    address: "C&B Road, Nathullabad Bus Terminal, Barishal-8200",
    zone: "Barishal Division",
    contactNo: "+8801711000801",
    latitude: 22.701,
    longitude: 90.3535,
  },
  {
    name: "Patuakhali Sadar Hub",
    code: "HUB-PAT-01",
    address: "Barishal-Kuakata Highway, Chowrasta, Patuakhali-8600",
    zone: "Barishal Division",
    contactNo: "+8801711000802",
    latitude: 22.3596,
    longitude: 90.3299,
  },
  {
    name: "Bhola Sadar Road Hub",
    code: "HUB-BHO-01",
    address: "Sadar Road, Kalinath Roy Bazar, Bhola-8300",
    zone: "Barishal Division",
    contactNo: "+8801711000803",
    latitude: 22.6859,
    longitude: 90.6482,
  },
  {
    name: "Pirojpur Bypass Hub",
    code: "HUB-PIR-01",
    address: "C&B Road, Puran Bus Stand, Pirojpur-8500",
    zone: "Barishal Division",
    contactNo: "+8801711000804",
    latitude: 22.5841,
    longitude: 89.972,
  },
  {
    name: "Mymensingh Charpara Hub",
    code: "HUB-MYM-01",
    address: "Charpara More, Medical Road, Mymensingh-2200",
    zone: "Mymensingh Division",
    contactNo: "+8801711000901",
    latitude: 24.7471,
    longitude: 90.4203,
  },
  {
    name: "Jamalpur Gatepar Hub",
    code: "HUB-JAM-01",
    address: "Station Road, Gatepar, Jamalpur-2000",
    zone: "Mymensingh Division",
    contactNo: "+8801711000902",
    latitude: 24.9375,
    longitude: 89.9378,
  },
  {
    name: "Sherpur New Market Hub",
    code: "HUB-SHE-01",
    address: "New Market More, Thanar More, Sherpur-2100",
    zone: "Mymensingh Division",
    contactNo: "+8801711000903",
    latitude: 25.0205,
    longitude: 90.0153,
  },
];

export const seedAdmin = async () => {
  try {
    const isAdminExist = await prisma.user.findFirst({
      where: {
        role: Role.ADMIN,
      },
    });

    if (isAdminExist) {
      console.log("Super Admin Already Exists");
      return;
    }

    const name = config.admin_name;
    const email = config.admin_email;
    const password = config.admin_password;

    if (!name || !email || !password) {
      throw new Error("Admin Name, Email, Password Missing In Env File");
    }

    const hashedPassword = await bcrypt.hash(
      password,
      Number(config.bcrypt_salt_rounds)
    );

    const admin = await prisma.user.create({
      data: {
        name,
        email,
        role: Role.ADMIN,
        password: hashedPassword,
        needPasswordChange: false,
        emailVerified: true,
      },
    });

    console.log("Admin Created :", admin.email);
  } catch (error) {
    console.log("Error Seeding Super Admin :", error);
  }
};

export const seedHubs = async () => {
  try {
    const result = await prisma.hub.createMany({
      data: initialHubsData,
      skipDuplicates: true,
    });

    if (result.count > 0) {
      console.log(`Successfully seeded ${result.count} new hubs (Total configured: ${initialHubsData.length}).`);
    } else {
      console.log(`All ${initialHubsData.length} hubs already exist in the database.`);
    }
  } catch (error) {
    console.error("Error Seeding Hubs :", error);
  }
};