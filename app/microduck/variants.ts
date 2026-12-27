const AMBER_YELLOW = {
  color: [1.0, 0.413, 0.007],
  roughness: 0.4,
  metalness: 0.0,
}; // #ffb52e
const BRIGHT_ORANGE = {
  color: [1.0, 0.144, 0.008],
  roughness: 0.45,
  metalness: 0.0,
}; // #ff7a2f
const AMBER = { color: [0.847, 0.339, 0.022], roughness: 0.45, metalness: 0.0 }; // #eda63e
const CLEAN_YELLOW = {
  color: [1.0, 0.608, 0.021],
  roughness: 0.4,
  metalness: 0.0,
}; // #ffd23f
const CREAM = { color: [0.888, 0.86, 0.798], roughness: 0.35, metalness: 0.0 }; // #f2efe8
const DARK = { color: [0.012, 0.012, 0.014], roughness: 0.55, metalness: 0.3 }; // #1d1d1f
const GRAY = { color: [0.256, 0.256, 0.279], roughness: 0.5, metalness: 0.35 }; // #8b8b90
const LENS = { color: [0.01, 0.012, 0.02], roughness: 0.05, metalness: 0.0 };

const WARM_GRAY = {
  color: [0.328, 0.312, 0.283],
  roughness: 0.35,
  metalness: 0.0,
}; // #9b9892
const AMBER_ORANGE = {
  color: [0.815, 0.321, 0.019],
  roughness: 0.5,
  metalness: 0.0,
}; // #e9a23b
const CHARCOAL = {
  color: [0.028, 0.028, 0.033],
  roughness: 0.5,
  metalness: 0.0,
}; // #2f2f33
const CHARCOAL_FACE = {
  color: [0.044, 0.044, 0.051],
  roughness: 0.5,
  metalness: 0.0,
}; // #3c3c40
const CHARCOAL_BODY = {
  color: [0.017, 0.017, 0.019],
  roughness: 0.5,
  metalness: 0.0,
}; // #232326
const LIGHT_WARM_GRAY = {
  color: [0.485, 0.459, 0.416],
  roughness: 0.35,
  metalness: 0.0,
}; // #b9b5ae
const PURPLE_RING = {
  color: [0.443, 0.308, 0.663],
  roughness: 0.4,
  metalness: 0.0,
}; // #b098d0
const PURPLE_SOLE = {
  color: [0.221, 0.134, 0.465],
  roughness: 0.45,
  metalness: 0.0,
}; // #8068b0
const LAVENDER_SHELL = {
  color: [0.462, 0.367, 0.688],
  roughness: 0.35,
  metalness: 0.0,
}; // #b4a4d4
const SOFT_PURPLE = {
  color: [0.36, 0.23, 0.48],
  roughness: 0.45,
  metalness: 0.0,
}; // #a489b5
const PURPLE_FEET = {
  color: [0.164, 0.085, 0.584],
  roughness: 0.45,
  metalness: 0.0,
}; // #7a5fc9
const PALE_BLUE = {
  color: [0.441, 0.613, 0.723],
  roughness: 0.35,
  metalness: 0.0,
}; // #b6cfdd
const MEDIUM_BLUE = {
  color: [0.13, 0.321, 0.552],
  roughness: 0.35,
  metalness: 0.0,
}; // #6f9ec4
const BLUE_GRAY = {
  color: [0.183, 0.379, 0.565],
  roughness: 0.35,
  metalness: 0.0,
}; // #7fa9c6
const FEET_YELLOW = {
  color: [0.784, 0.455, 0.023],
  roughness: 0.5,
  metalness: 0.0,
}; // #e5b93e

export const VARIANTS = {
  classic: {
    headDome: CREAM,
    facePlate: WARM_GRAY,
    trim: BRIGHT_ORANGE,
    beakUpper: AMBER_YELLOW,
    beakLower: BRIGHT_ORANGE,
    tongue: AMBER_YELLOW,
    eyeRing: AMBER_YELLOW,
    lens: LENS,
    bodyShell: CREAM,
    sideShells: CREAM,
    legShells: CREAM,
    feet: BRIGHT_ORANGE,
    soles: CLEAN_YELLOW,
    hips: GRAY,
    mechDark: DARK,
    mechGray: GRAY,
  },
  charcoal: {
    headDome: CHARCOAL,
    facePlate: WARM_GRAY,
    trim: CLEAN_YELLOW,
    beakUpper: SOFT_PURPLE,
    beakLower: CLEAN_YELLOW,
    tongue: SOFT_PURPLE,
    eyeRing: PURPLE_RING,
    lens: LENS,
    bodyShell: CHARCOAL_BODY,
    sideShells: CHARCOAL_BODY,
    legShells: CHARCOAL_BODY,
    feet: CLEAN_YELLOW,
    soles: PURPLE_SOLE,
    hips: GRAY,
    mechDark: DARK,
    mechGray: GRAY,
  },
  purple: {
    headDome: LAVENDER_SHELL,
    facePlate: WARM_GRAY,
    trim: CLEAN_YELLOW,
    beakUpper: SOFT_PURPLE,
    beakLower: CLEAN_YELLOW,
    tongue: SOFT_PURPLE,
    eyeRing: PALE_BLUE,
    lens: LENS,
    bodyShell: LAVENDER_SHELL,
    sideShells: LAVENDER_SHELL,
    legShells: LAVENDER_SHELL,
    feet: CLEAN_YELLOW,
    soles: PURPLE_SOLE,
    hips: GRAY,
    mechDark: DARK,
    mechGray: GRAY,
    swatch: PURPLE_FEET,
  },
  blue: {
    headDome: PALE_BLUE,
    facePlate: WARM_GRAY,
    trim: BRIGHT_ORANGE,
    beakUpper: AMBER_YELLOW,
    beakLower: BRIGHT_ORANGE,
    tongue: AMBER_YELLOW,
    eyeRing: AMBER_YELLOW,
    lens: LENS,
    bodyShell: PALE_BLUE,
    sideShells: PALE_BLUE,
    legShells: PALE_BLUE,
    feet: BRIGHT_ORANGE,
    soles: CLEAN_YELLOW,
    hips: GRAY,
    mechDark: DARK,
    mechGray: GRAY,
  },
};
export function meshMaterialsFor(
  v: typeof VARIANTS.classic,
): Record<string, typeof CREAM> {
  return {
    "top_head_shell.stl": v.headDome,
    "bottom_head_shell.stl": v.trim,
    "face_part.stl": v.facePlate,
    "noenoeil.stl": v.eyeRing,
    "lens.stl": v.lens,
    "m12_lens_holder.stl": v.mechDark,
    "soft_mouth_top.stl": v.beakUpper,
    "jaw.stl": v.beakLower,
    "jaw_soft.stl": v.tongue,
    "trunk_base.stl": v.bodyShell,
    "left_shell.stl": v.sideShells,
    "right_shell.stl": v.sideShells,
    "upper_leg_left.stl": v.legShells,
    "upper_leg_right.stl": v.legShells,
    "hip_l.stl": v.hips,
    "foot_left.stl": v.feet,
    "foot_right.stl": v.feet,
    "ankle_left.stl": v.feet,
    "ankle_right.stl": v.feet,
    "sole_left.stl": v.soles,
    "sole_right.stl": v.soles,
    "ankle_l_v1.stl": v.feet,
    "ankle_r_v1.stl": v.feet,
    "roller_blade.stl": v.feet,
    "rim.stl": v.soles,
    "tire.stl": v.mechDark,
    "xl330.stl": v.mechDark,
    "leg.stl": v.mechGray,
    "seeed_bearing__configuration_default.stl": v.mechDark,
    "yaw2roll.stl": v.mechDark,
    "bearing_roll.stl": v.mechDark,
    "neck.stl": v.mechGray,
    "np_f970.stl": v.mechDark,
    "pcb__raspberry_pi_zero_2_w.stl": v.mechDark,
    "elec_rpi_robot_hat_pcb.stl": v.mechDark,
    "banana_pcb_locker.stl": v.mechDark,
    "speaker.stl": v.mechDark,
    "upper_leg_rigidity_plate.stl": v.mechGray,
    "yaw_roll_motion.stl": v.mechGray,
    "neck_pitch.stl": v.mechGray,
    "motor_support.stl": v.mechGray,
    "power_support.stl": v.mechGray,
    "seeed_bearing__configuration__22x16x4.stl": v.mechGray,
  };
}
