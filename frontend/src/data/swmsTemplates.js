// SWMS Templates for Common Trade Work
export const swmsTemplates = {
  electrical: {
    name: "Electrical Work",
    icon: "⚡",
    description: "High-risk electrical installation and maintenance",
    template: {
      work_description: "Electrical installation, testing, and maintenance work including power circuits, lighting, switchboards, and electrical equipment.",
      high_risk_activities: [
        "Working with live electricity",
        "Working at heights (ladders/scaffolding)",
        "Confined space entry (roof cavities)",
        "Use of power tools"
      ],
      hazards: [
        {
          hazard: "Electric shock or electrocution from live wires",
          risk_level: "Extreme",
          control_measures: [
            "Isolate power at main switchboard before commencing work",
            "Use lockout/tagout procedures",
            "Test for dead with approved voltage detector",
            "Use insulated tools rated for voltage",
            "Maintain safe working distance from live parts",
            "Never work on live circuits unless absolutely necessary and authorized"
          ],
          ppe_required: [
            "Insulated gloves (AS/NZS 2225)",
            "Safety boots with electrical hazard rating",
            "Arc flash rated clothing (if working live)",
            "Safety glasses",
            "Hard hat with chin strap"
          ]
        },
        {
          hazard: "Falls from heights (ladders, scaffolding, roofs)",
          risk_level: "High",
          control_measures: [
            "Use appropriate access equipment (scaffolding over ladders where possible)",
            "Ensure ladders are in good condition and set up correctly (1:4 ratio)",
            "Maintain 3 points of contact on ladders",
            "Use fall arrest system for work above 2 meters",
            "Barricade work area below to prevent access",
            "Never overreach - reposition ladder"
          ],
          ppe_required: [
            "Safety harness with lanyard (work above 2m)",
            "Non-slip safety boots",
            "Hard hat"
          ]
        },
        {
          hazard: "Arc flash and electrical burns",
          risk_level: "Extreme",
          control_measures: [
            "De-energize equipment before work",
            "Wear appropriate arc-rated PPE if working on energized equipment",
            "Stand to the side when operating switches",
            "Use insulated barriers and covers",
            "Follow arc flash risk assessment procedures"
          ],
          ppe_required: [
            "Arc flash suit (Category 2 minimum for live work)",
            "Face shield",
            "Insulated gloves",
            "Arc-rated long sleeves"
          ]
        },
        {
          hazard: "Manual handling injuries (cables, switchboards)",
          risk_level: "Medium",
          control_measures: [
            "Use mechanical aids (cable rollers, trolleys) for heavy items",
            "Team lift for items over 16kg",
            "Bend knees when lifting, keep back straight",
            "Plan cable runs to minimize manual handling"
          ],
          ppe_required: [
            "Work gloves",
            "Safety boots with ankle support"
          ]
        }
      ],
      emergency_contacts: "000 (Emergency) | Electrical Safety Office: 13 12 61",
      first_aid_location: "Site office or nominated vehicle"
    }
  },

  plumbing: {
    name: "Plumbing Work",
    icon: "🔧",
    description: "Water, gas, and drainage installation",
    template: {
      work_description: "Plumbing installation and repairs including water supply, drainage, gas fitting, and sanitary fixtures.",
      high_risk_activities: [
        "Working with gas lines",
        "Confined space entry (trenches, pits)",
        "Working at heights",
        "Hot work (soldering, welding)",
        "Asbestos disturbance (older buildings)"
      ],
      hazards: [
        {
          hazard: "Gas leak, explosion, or asphyxiation",
          risk_level: "Extreme",
          control_measures: [
            "Ensure gas supply is isolated before work begins",
            "Use gas detector to check for leaks",
            "Pressure test all gas lines before connection",
            "Use proper flaring and joining techniques",
            "Never use naked flames to detect gas leaks",
            "Ventilate area adequately",
            "Keep fire extinguisher nearby"
          ],
          ppe_required: [
            "Gas detection monitor",
            "Safety glasses",
            "Work gloves",
            "Steel cap boots"
          ]
        },
        {
          hazard: "Trench collapse or confined space hazards",
          risk_level: "Extreme",
          control_measures: [
            "Shore or bench trenches deeper than 1.5m",
            "Keep excavated material at least 1m from trench edge",
            "Provide safe access/egress (ladder every 6m)",
            "Test atmosphere in confined spaces before entry",
            "Use ventilation equipment in confined spaces",
            "Implement confined space entry permit system",
            "Station spotter at confined space entry"
          ],
          ppe_required: [
            "Hard hat",
            "High-visibility vest",
            "Safety harness (confined space)",
            "Atmospheric monitor",
            "Steel cap boots"
          ]
        },
        {
          hazard: "Burns from hot work (soldering, welding)",
          risk_level: "High",
          control_measures: [
            "Clear area of flammable materials",
            "Use heat-resistant mat or shield",
            "Allow adequate cooling time before handling",
            "Keep fire extinguisher within reach",
            "Obtain hot work permit if required",
            "Never solder near gas lines"
          ],
          ppe_required: [
            "Heat-resistant gloves",
            "Safety glasses or face shield",
            "Long sleeves (cotton/wool - not synthetic)",
            "Leather apron for welding"
          ]
        },
        {
          hazard: "Exposure to contaminated water or sewage",
          risk_level: "Medium",
          control_measures: [
            "Wear waterproof gloves when handling wastewater",
            "Wash hands thoroughly after work",
            "Dispose of contaminated materials properly",
            "Ensure tetanus vaccination is current",
            "Use eye protection when pressure testing"
          ],
          ppe_required: [
            "Waterproof gloves",
            "Safety glasses",
            "Washable work clothes",
            "Gumboots for sewer work"
          ]
        }
      ],
      emergency_contacts: "000 (Emergency) | Gas Emergency: 13 19 09",
      first_aid_location: "Site office or vehicle with first aid kit"
    }
  },

  carpentry: {
    name: "Carpentry & Building",
    icon: "🔨",
    description: "Timber framing, formwork, and general carpentry",
    template: {
      work_description: "Carpentry and building work including framing, formwork, decking, cabinetry, and general timber construction.",
      high_risk_activities: [
        "Working at heights (scaffolding, roof work)",
        "Use of power tools (saws, nail guns)",
        "Manual handling (timber, sheets)",
        "Demolition work"
      ],
      hazards: [
        {
          hazard: "Falls from heights (scaffolding, ladders, roofs)",
          risk_level: "Extreme",
          control_measures: [
            "Use fully planked and edge-protected scaffolding",
            "Install temporary edge protection on slabs/roofs",
            "Use appropriate ladder for task (extension/step)",
            "Secure ladders at top and bottom",
            "Use safety harness and anchor points above 2m",
            "Erect catch platforms or safety nets where practical",
            "Never work on roof in wet or windy conditions"
          ],
          ppe_required: [
            "Safety harness with double lanyard",
            "Hard hat with chin strap",
            "Non-slip work boots",
            "High-visibility clothing"
          ]
        },
        {
          hazard: "Cuts and lacerations from power tools",
          risk_level: "High",
          control_measures: [
            "Ensure all guards are in place and functional",
            "Use tools only for intended purpose",
            "Disconnect power when changing blades",
            "Keep work area clear of trip hazards",
            "Secure workpiece before cutting",
            "Never remove or disable safety guards",
            "Inspect tools before use"
          ],
          ppe_required: [
            "Safety glasses or face shield",
            "Hearing protection (muffs or plugs)",
            "Work gloves (not when using rotating equipment)",
            "Dust mask for cutting operations",
            "Steel cap boots"
          ]
        },
        {
          hazard: "Struck by falling objects or materials",
          risk_level: "High",
          control_measures: [
            "Barricade work areas below overhead work",
            "Use tool lanyards for tools used at height",
            "Stack materials safely, not above waist height",
            "Never throw tools or materials from height",
            "Use hoisting equipment for heavy items",
            "Ensure scaffold toe boards are in place"
          ],
          ppe_required: [
            "Hard hat at all times on site",
            "Steel cap boots",
            "High-visibility vest"
          ]
        },
        {
          hazard: "Nail gun injuries",
          risk_level: "High",
          control_measures: [
            "Use sequential trigger nail guns (not bump fire)",
            "Never point nail gun at yourself or others",
            "Disconnect air supply when not in use",
            "Check for hidden services before nailing",
            "Wear eye protection",
            "Receive training before use"
          ],
          ppe_required: [
            "Safety glasses",
            "Hearing protection",
            "Work gloves",
            "Steel cap boots"
          ]
        },
        {
          hazard: "Manual handling injuries (sheets, timber)",
          risk_level: "Medium",
          control_measures: [
            "Team lift for plasterboard sheets and long timber",
            "Use panel lifters or jacks for ceiling work",
            "Store materials at waist height where possible",
            "Bend knees, keep back straight when lifting",
            "Use trolleys or mechanical aids",
            "Plan work to minimize manual handling"
          ],
          ppe_required: [
            "Work gloves with grip",
            "Back support belt (optional)",
            "Steel cap boots"
          ]
        }
      ],
      emergency_contacts: "000 (Emergency) | Site Manager: [Insert Number]",
      first_aid_location: "Site office with Level 2 First Aid Kit"
    }
  },

  hvac: {
    name: "HVAC & Refrigeration",
    icon: "❄️",
    description: "Heating, ventilation, air conditioning and refrigeration",
    template: {
      work_description: "Installation, maintenance and repair of HVAC and refrigeration systems including ducting, refrigerant handling, and electrical components.",
      high_risk_activities: [
        "Working at heights (roof-mounted units)",
        "Refrigerant handling",
        "Electrical work on HVAC systems",
        "Confined space entry (roof cavities)",
        "Hot surfaces and steam"
      ],
      hazards: [
        {
          hazard: "Refrigerant exposure and asphyxiation",
          risk_level: "High",
          control_measures: [
            "Only handle refrigerants if licensed (ARCtick)",
            "Recover refrigerant before opening system",
            "Use refrigerant recovery equipment",
            "Work in well-ventilated areas",
            "Use refrigerant leak detector",
            "Never release refrigerant to atmosphere",
            "Store refrigerant cylinders upright and secure"
          ],
          ppe_required: [
            "Safety glasses",
            "Refrigerant handling gloves",
            "Respirator (for large leaks)",
            "Steel cap boots"
          ]
        },
        {
          hazard: "Falls from roofs or working at heights",
          risk_level: "Extreme",
          control_measures: [
            "Use roof ladder or crawl boards on fragile roofs",
            "Install temporary edge protection",
            "Use safety harness with roof anchor points",
            "Check roof structure can support weight + equipment",
            "Never work on wet or icy roofs",
            "Use appropriate access equipment"
          ],
          ppe_required: [
            "Safety harness and lanyard",
            "Hard hat",
            "Non-slip boots",
            "High-visibility clothing"
          ]
        },
        {
          hazard: "Electric shock from HVAC electrical components",
          risk_level: "High",
          control_measures: [
            "Isolate power before working on electrical components",
            "Use lockout/tagout procedures",
            "Test for dead before touching",
            "Only licensed electricians work on high-voltage systems",
            "Keep disconnect switches accessible",
            "Check for residual charge in capacitors"
          ],
          ppe_required: [
            "Insulated gloves",
            "Safety glasses",
            "Electrical safety boots",
            "Voltage detector"
          ]
        },
        {
          hazard: "Burns from hot surfaces, refrigerant, or steam",
          risk_level: "Medium",
          control_measures: [
            "Allow equipment to cool before maintenance",
            "Wear heat-resistant gloves when required",
            "Pressure test systems carefully",
            "Depressurize before opening systems",
            "Use caution around boilers and hot water systems"
          ],
          ppe_required: [
            "Heat-resistant gloves",
            "Face shield for high-pressure work",
            "Long sleeves",
            "Safety glasses"
          ]
        },
        {
          hazard: "Confined space hazards (roof cavities, plant rooms)",
          risk_level: "High",
          control_measures: [
            "Test atmosphere before entry",
            "Ensure adequate ventilation",
            "Use confined space entry permit",
            "Station observer at entry point",
            "Provide emergency retrieval equipment",
            "Ensure communication with spotter"
          ],
          ppe_required: [
            "Atmospheric monitor",
            "Safety harness",
            "Head lamp",
            "Dust mask or respirator"
          ]
        }
      ],
      emergency_contacts: "000 (Emergency) | Refrigerant Emergency: [ARCtick Hotline]",
      first_aid_location: "Vehicle or site office"
    }
  },

  general: {
    name: "General Construction",
    icon: "🏗️",
    description: "General building and construction work",
    template: {
      work_description: "General construction and building work including site preparation, concrete work, demolition, and general building tasks.",
      high_risk_activities: [
        "Excavation and trenching",
        "Demolition work",
        "Working at heights",
        "Plant and equipment operation",
        "Working near services (underground/overhead)"
      ],
      hazards: [
        {
          hazard: "Struck by mobile plant or vehicles",
          risk_level: "Extreme",
          control_measures: [
            "Implement traffic management plan",
            "Use spotters for reversing vehicles",
            "Maintain exclusion zones around plant",
            "Wear high-visibility clothing at all times",
            "Establish designated pedestrian walkways",
            "Use audible reversing alarms on all plant",
            "Never walk behind reversing vehicles"
          ],
          ppe_required: [
            "High-visibility vest (Day/Night rated)",
            "Hard hat",
            "Steel cap boots",
            "Safety glasses"
          ]
        },
        {
          hazard: "Trench collapse or excavation hazards",
          risk_level: "Extreme",
          control_measures: [
            "Dial before you dig (1100) for service location",
            "Shore or bench trenches over 1.5m deep",
            "Keep excavated material 1m from edge",
            "Provide safe access (ladder every 6m)",
            "Daily inspection by competent person",
            "Barricade and sign open excavations",
            "Pump out water if required"
          ],
          ppe_required: [
            "Hard hat",
            "High-visibility vest",
            "Steel cap boots",
            "Gloves"
          ]
        },
        {
          hazard: "Contact with underground or overhead services",
          risk_level: "Extreme",
          control_measures: [
            "Obtain service location plans before excavation",
            "Use non-conductive locating equipment",
            "Hand dig within 500mm of services",
            "Maintain 3m clearance from overhead powerlines",
            "Use insulated tools near electrical services",
            "Have services marked on ground",
            "Brief all workers on service locations daily"
          ],
          ppe_required: [
            "Dielectric (insulated) boots near power",
            "Hard hat",
            "High-visibility clothing",
            "Safety glasses"
          ]
        },
        {
          hazard: "Structural collapse during demolition",
          risk_level: "Extreme",
          control_measures: [
            "Obtain demolition permit if required",
            "Engage structural engineer for assessment",
            "Demolish in reverse order of construction",
            "Establish exclusion zones",
            "Shore or support structures as required",
            "Remove materials in controlled manner",
            "Never undercut structures"
          ],
          ppe_required: [
            "Hard hat",
            "High-visibility vest",
            "Steel cap boots",
            "Dust mask (P2)",
            "Safety glasses"
          ]
        },
        {
          hazard: "Exposure to silica dust (cutting, grinding)",
          risk_level: "High",
          control_measures: [
            "Use water suppression when cutting",
            "Use on-tool dust extraction",
            "Work in well-ventilated areas",
            "Wet down work area to suppress dust",
            "Never dry sweep silica dust",
            "Conduct health monitoring for high-risk workers"
          ],
          ppe_required: [
            "P2 respirator or powered air purifying respirator",
            "Safety glasses",
            "Gloves",
            "Washable work clothes"
          ]
        }
      ],
      emergency_contacts: "000 (Emergency) | Site Manager: [Insert] | Before You Dig: 1100",
      first_aid_location: "Site office - Level 2 First Aid Kit"
    }
  }
};

export const getTemplatesList = () => {
  return Object.keys(swmsTemplates).map(key => ({
    id: key,
    name: swmsTemplates[key].name,
    icon: swmsTemplates[key].icon,
    description: swmsTemplates[key].description
  }));
};

export const getTemplate = (templateId) => {
  return swmsTemplates[templateId]?.template || null;
};
