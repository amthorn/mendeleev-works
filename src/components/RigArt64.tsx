import type { SiteId } from '../types/game';

interface RigArt64Props {
  siteId: SiteId;
  className?: string;
}

/**
 * 30 bespoke 64x64 high-detail pixel-art illustrations — one unique scene per rig type.
 * Crisp pixel edges with rich multi-tone shading, highlights, lighting, and biome props.
 */
export function RigArt64({ siteId, className = 'w-16 h-16' }: RigArt64Props) {
  return (
    <svg
      viewBox="0 0 64 64"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {renderRigScene(siteId)}
    </svg>
  );
}

function renderRigScene(siteId: SiteId) {
  switch (siteId) {
    // 1. SURFACE QUARRY RIG (C, O, Fe, Cu) — Open-pit terraced quarry with wooden gantry & copper-iron ore cart
    case 'surface_quarry':
      return (
        <>
          <rect width="64" height="64" fill="#6ab8ed" />
          <rect y="14" width="64" height="14" fill="#8fd0f7" />
          <rect x="6" y="5" width="12" height="4" fill="#ffffff" />
          <rect x="10" y="3" width="6" height="2" fill="#ffffff" />
          <rect x="44" y="7" width="14" height="4" fill="#ffffff" />
          {/* Distant hillside */}
          <rect x="0" y="20" width="64" height="10" fill="#4f9954" />
          <rect x="4" y="18" width="22" height="4" fill="#65b867" />
          <rect x="38" y="19" width="26" height="4" fill="#65b867" />
          {/* Stepped quarry rock face */}
          <rect x="2" y="24" width="60" height="28" fill="#182028" />
          <rect x="4" y="26" width="56" height="24" fill="#8f6339" />
          <rect x="4" y="26" width="56" height="5" fill="#b88551" />
          <rect x="6" y="32" width="14" height="4" fill="#734c29" />
          <rect x="46" y="33" width="12" height="4" fill="#734c29" />
          {/* Timber mine portal */}
          <rect x="16" y="22" width="32" height="30" fill="#182028" />
          <rect x="18" y="24" width="28" height="5" fill="#d99638" />
          <rect x="18" y="24" width="28" height="2" fill="#f7cf79" />
          <rect x="18" y="29" width="5" height="21" fill="#b57422" />
          <rect x="41" y="29" width="5" height="21" fill="#b57422" />
          <rect x="23" y="29" width="18" height="21" fill="#141922" />
          {/* Hanging lantern */}
          <rect x="31" y="29" width="2" height="4" fill="#506070" />
          <rect x="29" y="33" width="6" height="5" fill="#ffe066" />
          <rect x="30" y="34" width="4" height="3" fill="#ffffff" />
          {/* Ore Cart filled with glowing Copper & Iron */}
          <rect x="22" y="40" width="20" height="10" fill="#182028" />
          <rect x="24" y="42" width="16" height="6" fill="#5a6c82" />
          <rect x="24" y="42" width="16" height="2" fill="#9fb2c7" />
          <rect x="25" y="37" width="14" height="5" fill="#d96b27" />
          <rect x="28" y="35" width="8" height="3" fill="#ff9e4a" />
          <rect x="27" y="38" width="4" height="2" fill="#b0bec5" />
          <rect x="34" y="37" width="4" height="2" fill="#ffd966" />
          <rect x="25" y="49" width="4" height="4" fill="#cfd8e8" />
          <rect x="35" y="49" width="4" height="4" fill="#cfd8e8" />
          {/* Grass & Iron Rails */}
          <rect y="52" width="64" height="12" fill="#4fa84b" />
          <rect y="52" width="64" height="2" fill="#82db7b" />
          <rect x="14" y="52" width="36" height="12" fill="#c2b090" />
          <rect x="20" y="52" width="3" height="12" fill="#4a5869" />
          <rect x="41" y="52" width="3" height="12" fill="#4a5869" />
          <rect x="18" y="55" width="28" height="2" fill="#7d532b" />
          <rect x="18" y="59" width="28" height="2" fill="#7d532b" />
        </>
      );

    // 2. BAUXITE & SILICA PIT (Si, Al, Ca, S) — Red clay pit, yellow bucket excavator, white silica pile & sulfur steam
    case 'bauxite_pit':
      return (
        <>
          <rect width="64" height="64" fill="#87cef5" />
          <rect y="20" width="64" height="44" fill="#b55532" />
          {/* Stepped terracotta bauxite terraces */}
          <rect x="0" y="24" width="64" height="4" fill="#d9754c" />
          <rect x="0" y="34" width="64" height="4" fill="#913d20" />
          <rect x="0" y="46" width="64" height="18" fill="#783018" />
          {/* White silica sand mound (left) */}
          <rect x="4" y="42" width="20" height="14" fill="#182028" />
          <rect x="6" y="44" width="16" height="10" fill="#e6e2d3" />
          <rect x="10" y="40" width="8" height="4" fill="#ffffff" />
          <rect x="8" y="44" width="6" height="3" fill="#ffffff" />
          {/* Yellow sulfur vent (right) */}
          <rect x="48" y="40" width="12" height="12" fill="#182028" />
          <rect x="50" y="42" width="8" height="8" fill="#e5c124" />
          <rect x="52" y="42" width="4" height="3" fill="#fff699" />
          <rect x="52" y="32" width="4" height="6" fill="#fff5b8" opacity="0.85" />
          <rect x="54" y="26" width="4" height="5" fill="#ffffff" opacity="0.7" />
          {/* Yellow Industrial Scoop Excavator */}
          <rect x="24" y="22" width="18" height="14" fill="#182028" />
          <rect x="26" y="24" width="14" height="10" fill="#e8ad22" />
          <rect x="28" y="25" width="7" height="5" fill="#82d9ff" />
          <rect x="26" y="34" width="18" height="6" fill="#182028" />
          <rect x="28" y="35" width="14" height="4" fill="#4f5d6b" />
          {/* Boom arm & scoop */}
          <rect x="14" y="14" width="14" height="5" fill="#182028" />
          <rect x="16" y="15" width="10" height="3" fill="#f7ce46" />
          <rect x="12" y="18" width="5" height="14" fill="#182028" />
          <rect x="13" y="19" width="3" height="12" fill="#f7ce46" />
          <rect x="8" y="30" width="10" height="8" fill="#182028" />
          <rect x="10" y="32" width="6" height="4" fill="#9fb2c7" />
        </>
      );

    // 3. GALENA & TIN SHAFT (P, Zn, Sn, Pb) — Tall timber pulley headframe over deep vertical shaft
    case 'galena_shaft':
      return (
        <>
          <rect width="64" height="64" fill="#4e637d" />
          <rect y="18" width="64" height="22" fill="#6b84a3" />
          <rect y="40" width="64" height="24" fill="#5c4e3e" />
          <rect y="40" width="64" height="3" fill="#182028" />
          {/* Headframe A-Frame Tower */}
          <rect x="20" y="6" width="24" height="36" fill="#182028" />
          <rect x="22" y="8" width="4" height="32" fill="#a87032" />
          <rect x="38" y="8" width="4" height="32" fill="#a87032" />
          <rect x="22" y="8" width="20" height="4" fill="#d99642" />
          <rect x="26" y="12" width="12" height="28" fill="#6b84a3" />
          {/* Cross braces */}
          <rect x="26" y="22" width="12" height="3" fill="#8f5a24" />
          {/* Iron Pulley Wheel at top */}
          <rect x="26" y="10" width="12" height="12" fill="#182028" />
          <rect x="28" y="12" width="8" height="8" fill="#8a9db3" />
          <rect x="30" y="14" width="4" height="4" fill="#cfdbe8" />
          {/* Cable & Shaft Opening */}
          <rect x="31" y="22" width="2" height="24" fill="#182028" />
          <rect x="16" y="42" width="32" height="20" fill="#182028" />
          <rect x="19" y="45" width="26" height="17" fill="#10151c" />
          {/* Hanging Galena/Lead/Tin Ore Bucket */}
          <rect x="25" y="46" width="14" height="10" fill="#4f5f73" />
          <rect x="27" y="43" width="10" height="4" fill="#a9bdd4" />
          <rect x="29" y="41" width="6" height="3" fill="#dce8f5" />
          {/* Stacked Tin & Lead Ingots on side */}
          <rect x="4" y="46" width="10" height="6" fill="#182028" />
          <rect x="5" y="47" width="8" height="4" fill="#a2b4c7" />
          <rect x="50" y="46" width="10" height="6" fill="#182028" />
          <rect x="51" y="47" width="8" height="4" fill="#7c8b9c" />
        </>
      );

    // 4. FERRO-ALLOY MINE (Cr, Mn, Co, Ni) — Armored steel-arch blast portal with cobalt floodlights
    case 'alloy_mine':
      return (
        <>
          <rect width="64" height="64" fill="#2c3a4d" />
          <rect y="20" width="64" height="44" fill="#465466" />
          {/* Dark slate cliff */}
          <rect x="4" y="12" width="56" height="40" fill="#182028" />
          <rect x="6" y="14" width="52" height="36" fill="#526275" />
          <rect x="8" y="16" width="48" height="6" fill="#74889e" />
          {/* Chrome Reinforced Steel Arch */}
          <rect x="14" y="22" width="36" height="30" fill="#182028" />
          <rect x="16" y="24" width="32" height="26" fill="#9fb2c7" />
          <rect x="18" y="26" width="28" height="24" fill="#d4e1f0" />
          <rect x="21" y="29" width="22" height="21" fill="#16202e" />
          {/* Cobalt & Chrome Blast Lamps */}
          <rect x="10" y="24" width="6" height="6" fill="#182028" />
          <rect x="11" y="25" width="4" height="4" fill="#4da6ff" />
          <rect x="48" y="24" width="6" height="6" fill="#182028" />
          <rect x="49" y="25" width="4" height="4" fill="#4da6ff" />
          {/* Interior glowing furnace/alloy crucible */}
          <rect x="25" y="38" width="14" height="10" fill="#3a4a5e" />
          <rect x="27" y="35" width="10" height="4" fill="#5cb8ff" />
          <rect x="29" y="33" width="6" height="3" fill="#c7f0ff" />
          {/* Heavy steel floor plate */}
          <rect y="50" width="64" height="14" fill="#334052" />
          <rect y="50" width="64" height="2" fill="#182028" />
          <rect x="6" y="54" width="10" height="6" fill="#8296ad" />
          <rect x="48" y="54" width="10" height="6" fill="#8296ad" />
        </>
      );

    // 5. SILVER & BARITE VEIN (Ag, Ba, Hg, Bi) — Subterranean sparkling silver crystal grotto & mercury trough
    case 'silver_vein':
      return (
        <>
          <rect width="64" height="64" fill="#1b2230" />
          {/* Cavern walls */}
          <rect x="0" y="0" width="16" height="64" fill="#364154" />
          <rect x="48" y="0" width="16" height="64" fill="#364154" />
          <rect x="0" y="0" width="64" height="14" fill="#2a3445" />
          <rect x="0" y="48" width="64" height="16" fill="#465369" />
          {/* Sparkling Silver Crystal Veins */}
          <rect x="12" y="16" width="12" height="26" fill="#182028" />
          <rect x="14" y="18" width="8" height="22" fill="#c7d5e8" />
          <rect x="15" y="14" width="4" height="24" fill="#ffffff" />
          <rect x="42" y="20" width="12" height="24" fill="#182028" />
          <rect x="44" y="22" width="8" height="20" fill="#b4c4d9" />
          <rect x="47" y="18" width="3" height="22" fill="#ffffff" />
          {/* Iridescent Bismuth Hopper Crystal (center) */}
          <rect x="25" y="20" width="14" height="14" fill="#182028" />
          <rect x="27" y="22" width="10" height="10" fill="#70d6ff" />
          <rect x="29" y="24" width="6" height="6" fill="#ff70d6" />
          <rect x="30" y="25" width="4" height="4" fill="#ffe066" />
          {/* Liquid Mercury Basin */}
          <rect x="16" y="44" width="32" height="12" fill="#182028" />
          <rect x="18" y="46" width="28" height="8" fill="#8d9db0" />
          <rect x="20" y="47" width="16" height="3" fill="#e6f0fa" />
          <rect x="24" y="48" width="8" height="1" fill="#ffffff" />
          {/* Sparkle stars */}
          <rect x="22" y="12" width="2" height="2" fill="#ffffff" />
          <rect x="40" y="14" width="2" height="2" fill="#ffffff" />
        </>
      );

    // 6. TRACE METALLOID DRIFT (Ga, Ge, As, Sb) — High-tech cyan semiconductor crystal tunnel with laser scanner
    case 'metalloid_drift':
      return (
        <>
          <rect width="64" height="64" fill="#162833" />
          {/* Tunnel ribs */}
          <rect x="6" y="6" width="52" height="52" fill="#223e4f" />
          <rect x="12" y="12" width="40" height="40" fill="#172d3b" />
          <rect x="18" y="18" width="28" height="28" fill="#0f1f29" />
          {/* Glowing Cyan Germanium & Silicon-like Crystals */}
          <rect x="10" y="26" width="10" height="20" fill="#182028" />
          <rect x="12" y="28" width="6" height="16" fill="#32c5db" />
          <rect x="13" y="24" width="3" height="18" fill="#b8f7ff" />
          <rect x="44" y="24" width="10" height="22" fill="#182028" />
          <rect x="46" y="26" width="6" height="18" fill="#2aa8bd" />
          <rect x="48" y="22" width="3" height="18" fill="#9ef2ff" />
          {/* Center Laser Spectrometer Rig */}
          <rect x="24" y="26" width="16" height="24" fill="#182028" />
          <rect x="26" y="28" width="12" height="20" fill="#899fb5" />
          <rect x="28" y="30" width="8" height="6" fill="#142230" />
          <rect x="29" y="32" width="6" height="2" fill="#62f598" />
          {/* Laser beam scanning left crystal */}
          <rect x="18" y="34" width="8" height="2" fill="#ff526f" />
          {/* Metallic Gallium tray */}
          <rect x="18" y="48" width="28" height="10" fill="#182028" />
          <rect x="20" y="50" width="24" height="6" fill="#a8c9de" />
          <rect x="22" y="51" width="10" height="2" fill="#ffffff" />
        </>
      );

    // 7. BRINE EVAPORATION POND (H, Na, Cl, Mg) — Coastal salt pans, wooden windmill pump & salt cones
    case 'brine_pond':
      return (
        <>
          <rect width="64" height="64" fill="#7fd0fa" />
          <rect x="46" y="5" width="12" height="12" fill="#182028" />
          <rect x="48" y="7" width="8" height="8" fill="#ffe047" />
          <rect x="49" y="8" width="4" height="4" fill="#fff9c4" />
          {/* Wooden Windmill Pump (left) */}
          <rect x="10" y="14" width="8" height="22" fill="#182028" />
          <rect x="12" y="16" width="4" height="18" fill="#c98532" />
          <rect x="6" y="8" width="16" height="4" fill="#f8f7ee" />
          <rect x="12" y="2" width="4" height="16" fill="#f8f7ee" />
          <rect x="12" y="8" width="4" height="4" fill="#182028" />
          {/* Sandy levee & Cerulean Brine Pans */}
          <rect y="30" width="64" height="34" fill="#e6cfa1" />
          <rect y="30" width="64" height="3" fill="#182028" />
          <rect x="4" y="34" width="56" height="26" fill="#182028" />
          <rect x="6" y="36" width="52" height="22" fill="#2185c4" />
          <rect x="8" y="38" width="48" height="18" fill="#32a4e6" />
          <rect x="10" y="40" width="16" height="3" fill="#99e8ff" />
          <rect x="34" y="48" width="18" height="3" fill="#99e8ff" />
          {/* Wooden Sluice Divider */}
          <rect x="29" y="34" width="6" height="26" fill="#182028" />
          <rect x="30" y="35" width="4" height="24" fill="#c98532" />
          {/* Sparkling White Salt Pyramids */}
          <rect x="24" y="22" width="14" height="10" fill="#182028" />
          <rect x="26" y="24" width="10" height="6" fill="#f8f7ee" />
          <rect x="29" y="21" width="4" height="3" fill="#ffffff" />
          <rect x="46" y="24" width="14" height="8" fill="#182028" />
          <rect x="48" y="26" width="10" height="4" fill="#ffffff" />
        </>
      );

    // 8. LITHIUM & POTASH PAN (Li, K, B, F) — Turquoise salar basin with rose-pink potash dikes & solar panels
    case 'lithium_pan':
      return (
        <>
          <rect width="64" height="64" fill="#ffbe76" />
          <rect y="14" width="64" height="14" fill="#ffda9e" />
          {/* Desert mesas */}
          <rect x="0" y="18" width="24" height="12" fill="#c47447" />
          <rect x="38" y="16" width="26" height="14" fill="#b36339" />
          {/* Salar Floor */}
          <rect y="28" width="64" height="36" fill="#f2d3c2" />
          <rect y="28" width="64" height="3" fill="#182028" />
          {/* Vivid Turquoise Lithium Basin (left) */}
          <rect x="4" y="33" width="28" height="26" fill="#182028" />
          <rect x="6" y="35" width="24" height="22" fill="#19b5bd" />
          <rect x="8" y="37" width="20" height="18" fill="#3de0e8" />
          <rect x="10" y="40" width="10" height="3" fill="#c7fcff" />
          {/* Rose Potash Evaporation Basin (right) */}
          <rect x="34" y="33" width="26" height="26" fill="#182028" />
          <rect x="36" y="35" width="22" height="22" fill="#d96b96" />
          <rect x="38" y="37" width="18" height="18" fill="#f294b8" />
          <rect x="42" y="42" width="10" height="3" fill="#ffd9e8" />
          {/* Solar Monitoring Tower */}
          <rect x="27" y="14" width="10" height="16" fill="#182028" />
          <rect x="29" y="16" width="6" height="12" fill="#dce6f0" />
          <rect x="25" y="10" width="14" height="6" fill="#182028" />
          <rect x="26" y="11" width="12" height="4" fill="#2968b8" />
          <rect x="28" y="12" width="8" height="1" fill="#82e0ff" />
        </>
      );

    // 9. HALIDE BRINE CONDENSER (Br, I, Rb, Sr) — Twin amber bromine & violet iodine glass pressure vats
    case 'halide_vat':
      return (
        <>
          <rect width="64" height="64" fill="#212e42" />
          <rect y="48" width="64" height="16" fill="#46576e" />
          <rect y="48" width="64" height="3" fill="#182028" />
          {/* Connecting overhead copper pipe */}
          <rect x="14" y="10" width="36" height="6" fill="#182028" />
          <rect x="16" y="11" width="32" height="4" fill="#d9853b" />
          <rect x="16" y="11" width="32" height="1" fill="#ffd099" />
          {/* Left Vat: Deep Amber-Red Bromine */}
          <rect x="8" y="16" width="20" height="34" fill="#182028" />
          <rect x="10" y="18" width="16" height="30" fill="#8a2819" />
          <rect x="10" y="24" width="16" height="24" fill="#cc4425" />
          <rect x="12" y="20" width="4" height="24" fill="#ff8f6b" />
          {/* Right Vat: Glowing Violet Iodine */}
          <rect x="36" y="16" width="20" height="34" fill="#182028" />
          <rect x="38" y="18" width="16" height="30" fill="#4e247a" />
          <rect x="38" y="24" width="16" height="24" fill="#8242c7" />
          <rect x="40" y="20" width="4" height="24" fill="#d2a8ff" />
          {/* Center Brass Pressure Gauge */}
          <rect x="27" y="24" width="10" height="10" fill="#182028" />
          <rect x="29" y="26" width="6" height="6" fill="#f8f7ee" />
          <rect x="31" y="27" width="2" height="3" fill="#cc2936" />
          {/* Support pipes */}
          <rect x="28" y="34" width="8" height="16" fill="#708498" />
        </>
      );

    // 10. ALKALI THERMAL WELL (Be, Cs, Se, Te) — Steaming geothermal geyser wellhead with red-gold piping
    case 'alkali_well':
      return (
        <>
          <rect width="64" height="64" fill="#4a3852" />
          <rect y="36" width="64" height="28" fill="#6b5146" />
          <rect y="36" width="64" height="3" fill="#182028" />
          {/* Rising geothermal steam plume */}
          <rect x="24" y="4" width="16" height="14" fill="#ffffff" />
          <rect x="20" y="10" width="24" height="12" fill="#e6f2fa" />
          <rect x="26" y="20" width="12" height="10" fill="#c7e0f2" />
          {/* Geothermal Red-Orange Wellhead Valve Tree */}
          <rect x="22" y="26" width="20" height="24" fill="#182028" />
          <rect x="24" y="28" width="16" height="20" fill="#c94632" />
          <rect x="26" y="28" width="5" height="20" fill="#f27a63" />
          {/* Cross Valve Wheels */}
          <rect x="14" y="32" width="36" height="6" fill="#182028" />
          <rect x="16" y="33" width="32" height="4" fill="#e5ac24" />
          {/* Glowing Golden Cesium Separator Drum */}
          <rect x="44" y="38" width="16" height="18" fill="#182028" />
          <rect x="46" y="40" width="12" height="14" fill="#f0b632" />
          <rect x="48" y="42" width="4" height="10" fill="#fff2a6" />
          {/* Hot Spring Pool (left) */}
          <rect x="4" y="44" width="18" height="12" fill="#182028" />
          <rect x="6" y="46" width="14" height="8" fill="#32b8c9" />
          <rect x="8" y="48" width="8" height="2" fill="#b8f7ff" />
        </>
      );

    // 11. SMELTER FLUE COLLECTOR (Cd, In, Tl, Po) — Tall brick smokestack with electrostatic spark dome
    case 'smelter_flue':
      return (
        <>
          <rect width="64" height="64" fill="#4f5b6b" />
          <rect y="46" width="64" height="18" fill="#3a4452" />
          {/* Plume puffs */}
          <rect x="10" y="4" width="14" height="6" fill="#cfd8e3" />
          <rect x="16" y="10" width="10" height="5" fill="#9fb0c2" />
          {/* Tall Brick Smokestack (left) */}
          <rect x="12" y="14" width="14" height="40" fill="#182028" />
          <rect x="14" y="16" width="10" height="36" fill="#9e4332" />
          <rect x="14" y="20" width="10" height="2" fill="#702b1e" />
          <rect x="14" y="28" width="10" height="2" fill="#702b1e" />
          <rect x="14" y="36" width="10" height="2" fill="#702b1e" />
          <rect x="15" y="16" width="3" height="36" fill="#c76450" />
          {/* Overhead Flue Duct */}
          <rect x="24" y="22" width="16" height="8" fill="#182028" />
          <rect x="26" y="24" width="12" height="4" fill="#7f93a8" />
          {/* Electrostatic Precipitator Dome (right) */}
          <rect x="34" y="20" width="24" height="34" fill="#182028" />
          <rect x="36" y="22" width="20" height="30" fill="#2f7d65" />
          <rect x="38" y="24" width="6" height="26" fill="#52b898" />
          {/* Electric Collector Coils */}
          <rect x="40" y="14" width="12" height="8" fill="#182028" />
          <rect x="42" y="16" width="8" height="4" fill="#6ae8fc" />
          <rect x="45" y="11" width="2" height="5" fill="#ffe066" />
        </>
      );

    // 12. RADIOGENIC EVAPORATOR (At, Fr, Ra) — Lead-lined bunker chamber with hazard stripes & glowing magenta window
    case 'radio_evaporator':
      return (
        <>
          <rect width="64" height="64" fill="#242230" />
          <rect y="48" width="64" height="16" fill="#3a3d4a" />
          {/* Heavy Lead-Brick Bunker Housing */}
          <rect x="8" y="14" width="48" height="38" fill="#182028" />
          <rect x="10" y="16" width="44" height="34" fill="#5a6575" />
          <rect x="12" y="18" width="40" height="6" fill="#7f8ea3" />
          {/* Yellow/Black Hazard Trim */}
          <rect x="10" y="42" width="44" height="6" fill="#f0c424" />
          <rect x="14" y="42" width="6" height="6" fill="#182028" />
          <rect x="26" y="42" width="6" height="6" fill="#182028" />
          <rect x="38" y="42" width="6" height="6" fill="#182028" />
          <rect x="50" y="42" width="4" height="6" fill="#182028" />
          {/* Thick Lead-Glass Viewport with Glowing Radium/Astatine Vapor */}
          <rect x="18" y="24" width="28" height="14" fill="#182028" />
          <rect x="20" y="26" width="24" height="10" fill="#a8245c" />
          <rect x="22" y="28" width="20" height="6" fill="#ff5c93" />
          <rect x="26" y="29" width="12" height="4" fill="#ffd1e1" />
          {/* Top exhaust condenser */}
          <rect x="24" y="6" width="16" height="10" fill="#182028" />
          <rect x="26" y="8" width="12" height="6" fill="#8b9ab0" />
          <rect x="30" y="9" width="4" height="4" fill="#62f598" />
        </>
      );

    // 13. AIR-LIQUEFACTION TOWER (N, He, Ne, Ar) — Tall frosted cryo-distillation column with glowing neon rings
    case 'air_tower':
      return (
        <>
          <rect width="64" height="64" fill="#2e3f69" />
          <rect y="34" width="64" height="18" fill="#496094" />
          <rect y="52" width="64" height="12" fill="#5e6e82" />
          <rect y="52" width="64" height="2" fill="#182028" />
          {/* Frost clouds */}
          <rect x="4" y="10" width="14" height="6" fill="#d9efff" />
          <rect x="46" y="14" width="14" height="6" fill="#d9efff" />
          {/* Main Cryogenic Column */}
          <rect x="20" y="6" width="24" height="48" fill="#182028" />
          <rect x="22" y="8" width="20" height="44" fill="#9eb2c9" />
          <rect x="24" y="8" width="6" height="44" fill="#eaf4ff" />
          <rect x="36" y="8" width="6" height="44" fill="#697d96" />
          {/* Top Beacon */}
          <rect x="28" y="2" width="8" height="6" fill="#182028" />
          <rect x="30" y="3" width="4" height="4" fill="#6ae8fc" />
          {/* Glowing Gas Separation Rings */}
          <rect x="18" y="16" width="28" height="7" fill="#182028" />
          <rect x="20" y="18" width="24" height="3" fill="#a87dff" />
          <rect x="18" y="30" width="28" height="7" fill="#182028" />
          <rect x="20" y="32" width="24" height="3" fill="#42d6e8" />
          {/* Side Turbine Intakes */}
          <rect x="8" y="22" width="12" height="10" fill="#182028" />
          <rect x="10" y="24" width="8" height="6" fill="#7c8fa8" />
          <rect x="10" y="24" width="3" height="6" fill="#82f2ff" />
          <rect x="44" y="22" width="12" height="10" fill="#182028" />
          <rect x="46" y="24" width="8" height="6" fill="#7c8fa8" />
          <rect x="51" y="24" width="3" height="6" fill="#82f2ff" />
        </>
      );

    // 14. HEAVY NOBLE-GAS STILL (Kr, Xe, Rn) — Twin insulated spherical Dewar tanks with glowing Xenon-Krypton plasma tubes
    case 'noble_still':
      return (
        <>
          <rect width="64" height="64" fill="#1b1c36" />
          <rect y="50" width="64" height="14" fill="#3a405c" />
          <rect y="50" width="64" height="2" fill="#182028" />
          {/* Left Spherical Dewar Tank */}
          <rect x="6" y="24" width="22" height="24" fill="#182028" />
          <rect x="10" y="20" width="14" height="32" fill="#182028" />
          <rect x="8" y="26" width="18" height="20" fill="#8fa8c7" />
          <rect x="12" y="22" width="10" height="28" fill="#8fa8c7" />
          <rect x="10" y="26" width="6" height="8" fill="#e6f5ff" />
          {/* Right Spherical Dewar Tank */}
          <rect x="36" y="24" width="22" height="24" fill="#182028" />
          <rect x="40" y="20" width="14" height="32" fill="#182028" />
          <rect x="38" y="26" width="18" height="20" fill="#8fa8c7" />
          <rect x="42" y="22" width="10" height="28" fill="#8fa8c7" />
          <rect x="40" y="26" width="6" height="8" fill="#e6f5ff" />
          {/* Glowing Xenon-Krypton Plasma Bridge */}
          <rect x="20" y="10" width="24" height="12" fill="#182028" />
          <rect x="22" y="12" width="20" height="8" fill="#5c42b8" />
          <rect x="24" y="14" width="16" height="4" fill="#c7a8ff" />
          <rect x="28" y="15" width="8" height="2" fill="#ffffff" />
          {/* Vertical Glass Discharge Columns */}
          <rect x="15" y="14" width="4" height="10" fill="#70d6ff" />
          <rect x="45" y="14" width="4" height="10" fill="#a87dff" />
        </>
      );

    // 15. TITANIUM-TUNGSTEN BORE (Ti, V, Mo, W) — Heavy gold-frame mantle drill plunging into magma
    case 'titanium_bore':
      return (
        <>
          <rect width="64" height="64" fill="#362622" />
          <rect y="44" width="64" height="20" fill="#a6291b" />
          <rect y="50" width="64" height="14" fill="#e85d24" />
          <rect x="6" y="54" width="16" height="4" fill="#ffd94a" />
          <rect x="42" y="52" width="14" height="4" fill="#ffd94a" />
          {/* Heavy Derrick Top */}
          <rect x="10" y="4" width="44" height="12" fill="#182028" />
          <rect x="12" y="6" width="40" height="8" fill="#d99a26" />
          <rect x="14" y="6" width="36" height="3" fill="#ffe678" />
          {/* Motor Block */}
          <rect x="16" y="16" width="32" height="14" fill="#182028" />
          <rect x="18" y="18" width="28" height="10" fill="#5b6d82" />
          <rect x="20" y="18" width="8" height="10" fill="#9fb2c7" />
          <rect x="26" y="20" width="12" height="6" fill="#ffe047" />
          {/* Tungsten Spiral Auger */}
          <rect x="20" y="30" width="24" height="8" fill="#182028" />
          <rect x="22" y="31" width="20" height="6" fill="#d4dee8" />
          <rect x="22" y="31" width="8" height="6" fill="#ffffff" />
          <rect x="24" y="38" width="16" height="8" fill="#182028" />
          <rect x="26" y="39" width="12" height="6" fill="#a9b9c9" />
          <rect x="28" y="46" width="8" height="10" fill="#182028" />
          <rect x="30" y="47" width="4" height="8" fill="#ff9e3d" />
          <rect x="30" y="52" width="4" height="3" fill="#ffffff" />
        </>
      );

    // 16. REFRACTORY CORE DRILL (Zr, Nb, Hf, Ta) — Twin-piston armored heat-shielded bore platform
    case 'refractory_drill':
      return (
        <>
          <rect width="64" height="64" fill="#2b211e" />
          <rect y="46" width="64" height="18" fill="#8c3219" />
          <rect y="52" width="64" height="12" fill="#d95326" />
          {/* Twin Hydraulic Cylinders */}
          <rect x="8" y="10" width="12" height="34" fill="#182028" />
          <rect x="10" y="12" width="8" height="30" fill="#b57c24" />
          <rect x="11" y="12" width="3" height="30" fill="#f0bd5e" />
          <rect x="44" y="10" width="12" height="34" fill="#182028" />
          <rect x="46" y="12" width="8" height="30" fill="#b57c24" />
          <rect x="47" y="12" width="3" height="30" fill="#f0bd5e" />
          {/* Cross Gantry */}
          <rect x="18" y="14" width="28" height="10" fill="#182028" />
          <rect x="20" y="16" width="24" height="6" fill="#708294" />
          {/* Refractory Ceramic Heat Shield Bell */}
          <rect x="20" y="26" width="24" height="18" fill="#182028" />
          <rect x="22" y="28" width="20" height="14" fill="#e6dcd0" />
          <rect x="24" y="28" width="6" height="14" fill="#ffffff" />
          {/* White-Hot Plasma Core Piercer */}
          <rect x="28" y="44" width="8" height="14" fill="#ffe066" />
          <rect x="30" y="44" width="4" height="14" fill="#ffffff" />
        </>
      );

    // 17. GOLD & PLATINUM RIG (Au, Pt, Pd, Rh) — Gilded deep-shaft hoist with shimmering gold & platinum bars
    case 'noble_metal_rig':
      return (
        <>
          <rect width="64" height="64" fill="#24201c" />
          <rect y="44" width="64" height="20" fill="#473c2e" />
          {/* Ornate Brass & Gold Hoist Arch */}
          <rect x="12" y="6" width="40" height="40" fill="#182028" />
          <rect x="14" y="8" width="36" height="6" fill="#e0a819" />
          <rect x="14" y="8" width="36" height="2" fill="#fff29c" />
          <rect x="14" y="14" width="6" height="30" fill="#c28c10" />
          <rect x="44" y="14" width="6" height="30" fill="#c28c10" />
          <rect x="20" y="14" width="24" height="30" fill="#141210" />
          {/* Hoist Cable & Sparkling Platinum-Gold Ore Cradle */}
          <rect x="31" y="14" width="2" height="12" fill="#cfd8e8" />
          <rect x="22" y="24" width="20" height="16" fill="#182028" />
          <rect x="24" y="26" width="16" height="12" fill="#6e7c8f" />
          <rect x="26" y="22" width="12" height="6" fill="#ffd43b" />
          <rect x="28" y="20" width="8" height="3" fill="#fff7b8" />
          {/* Gold & Platinum Ingots stacked in front */}
          <rect x="6" y="48" width="16" height="10" fill="#182028" />
          <rect x="8" y="50" width="12" height="6" fill="#ffd43b" />
          <rect x="9" y="50" width="6" height="2" fill="#ffffff" />
          <rect x="42" y="48" width="16" height="10" fill="#182028" />
          <rect x="44" y="50" width="12" height="6" fill="#d4e4f7" />
          <rect x="45" y="50" width="6" height="2" fill="#ffffff" />
        </>
      );

    // 18. OSMIUM-IRIDIUM SINKER (Ru, Os, Ir, Re) — Ultra-heavy abyssal caisson with twin steel winches
    case 'osmium_sink':
      return (
        <>
          <rect width="64" height="64" fill="#1a222e" />
          <rect y="42" width="64" height="22" fill="#2b384a" />
          {/* Heavy Steel Caisson Frame */}
          <rect x="14" y="8" width="36" height="44" fill="#182028" />
          <rect x="16" y="10" width="32" height="40" fill="#52657a" />
          <rect x="18" y="12" width="10" height="36" fill="#7c93ad" />
          {/* Steel Cross Rivets */}
          <rect x="18" y="14" width="3" height="3" fill="#d9e6f5" />
          <rect x="43" y="14" width="3" height="3" fill="#d9e6f5" />
          <rect x="18" y="43" width="3" height="3" fill="#d9e6f5" />
          <rect x="43" y="43" width="3" height="3" fill="#d9e6f5" />
          {/* Dense Blue-Silver Osmium Core Pod */}
          <rect x="22" y="20" width="20" height="20" fill="#182028" />
          <rect x="24" y="22" width="16" height="16" fill="#4682b4" />
          <rect x="26" y="24" width="12" height="12" fill="#82c4f5" />
          <rect x="28" y="26" width="5" height="5" fill="#ffffff" />
          {/* Side Winch Drums */}
          <rect x="4" y="30" width="10" height="18" fill="#182028" />
          <rect x="6" y="32" width="6" height="14" fill="#a88432" />
          <rect x="50" y="30" width="10" height="18" fill="#182028" />
          <rect x="52" y="32" width="6" height="14" fill="#a88432" />
        </>
      );

    // 19. LIGHT RARE-EARTH AUGER (Sc, Y, La, Ce) — Rotating monazite sand trommel sieve & lavender ore chute
    case 'rare_earth_1':
      return (
        <>
          <rect width="64" height="64" fill="#3a2b42" />
          <rect y="44" width="64" height="20" fill="#705a46" />
          {/* Rotating Trommel Sieve Drum */}
          <rect x="10" y="18" width="44" height="22" fill="#182028" />
          <rect x="12" y="20" width="40" height="18" fill="#9fb0c4" />
          <rect x="12" y="20" width="40" height="5" fill="#dce8f5" />
          {/* Sieve slots */}
          <rect x="16" y="26" width="4" height="8" fill="#2c3847" />
          <rect x="24" y="26" width="4" height="8" fill="#2c3847" />
          <rect x="32" y="26" width="4" height="8" fill="#2c3847" />
          <rect x="40" y="26" width="4" height="8" fill="#2c3847" />
          {/* Glowing Lavender Rare-Earth Hopper Below */}
          <rect x="20" y="40" width="24" height="16" fill="#182028" />
          <rect x="22" y="42" width="20" height="12" fill="#b84da8" />
          <rect x="25" y="44" width="14" height="6" fill="#f5a8eb" />
          {/* Support Legs */}
          <rect x="10" y="40" width="6" height="18" fill="#526070" />
          <rect x="48" y="40" width="6" height="18" fill="#526070" />
        </>
      );

    // 20. MAGNET-ORE EXTRACTOR (Pr, Nd, Pm, Sm) — Giant horseshoe electromagnet with arcing flux rings
    case 'rare_earth_2':
      return (
        <>
          <rect width="64" height="64" fill="#211d36" />
          <rect y="48" width="64" height="16" fill="#3a3352" />
          {/* Giant Red & Silver Electromagnet */}
          <rect x="14" y="8" width="36" height="34" fill="#182028" />
          <rect x="16" y="10" width="32" height="10" fill="#cc2944" />
          <rect x="16" y="10" width="32" height="3" fill="#ff7088" />
          <rect x="16" y="20" width="10" height="20" fill="#cc2944" />
          <rect x="38" y="20" width="10" height="20" fill="#cc2944" />
          <rect x="26" y="20" width="12" height="22" fill="#211d36" />
          {/* Silver Magnetic Poles */}
          <rect x="16" y="34" width="10" height="6" fill="#dce8f5" />
          <rect x="38" y="34" width="10" height="6" fill="#dce8f5" />
          {/* Electric Magnetic Flux Arcs */}
          <rect x="20" y="42" width="24" height="3" fill="#6ae8fc" />
          <rect x="24" y="46" width="16" height="3" fill="#e574d8" />
          {/* Levitating Neodymium Ore Nuggets */}
          <rect x="28" y="48" width="8" height="8" fill="#182028" />
          <rect x="30" y="50" width="4" height="4" fill="#ff99f0" />
        </>
      );

    // 21. PHOSPHOR-EARTH RIG (Eu, Gd, Tb, Dy) — Tri-color luminescent RGB phosphor sorting kiln
    case 'rare_earth_3':
      return (
        <>
          <rect width="64" height="64" fill="#1c192b" />
          <rect y="50" width="64" height="14" fill="#323047" />
          {/* Main Kiln Body */}
          <rect x="8" y="14" width="48" height="38" fill="#182028" />
          <rect x="10" y="16" width="44" height="34" fill="#6e7c91" />
          <rect x="12" y="18" width="40" height="4" fill="#a8b8cf" />
          {/* 3 Glowing RGB Phosphor Chambers (Eu Red, Tb Green, Dy Blue) */}
          <rect x="14" y="24" width="10" height="20" fill="#182028" />
          <rect x="16" y="26" width="6" height="16" fill="#ff4769" />
          <rect x="17" y="28" width="2" height="12" fill="#ffc2cf" />
          <rect x="27" y="24" width="10" height="20" fill="#182028" />
          <rect x="29" y="26" width="6" height="16" fill="#38e06c" />
          <rect x="30" y="28" width="2" height="12" fill="#c7ffd8" />
          <rect x="40" y="24" width="10" height="20" fill="#182028" />
          <rect x="42" y="26" width="6" height="16" fill="#47a8ff" />
          <rect x="43" y="28" width="2" height="12" fill="#cce8ff" />
          {/* Top optical prism */}
          <rect x="26" y="6" width="12" height="8" fill="#182028" />
          <rect x="28" y="8" width="8" height="4" fill="#f5a8eb" />
        </>
      );

    // 22. HEAVY LANTHANIDE DRILL (Ho, Er, Tm, Yb) — Triple violet-magenta ionic leaching glass columns
    case 'rare_earth_4':
      return (
        <>
          <rect width="64" height="64" fill="#21162b" />
          <rect y="48" width="64" height="16" fill="#423254" />
          {/* Base Manifold */}
          <rect x="6" y="42" width="52" height="12" fill="#182028" />
          <rect x="8" y="44" width="48" height="8" fill="#708299" />
          {/* 3 Tall Leaching Columns */}
          {[10, 26, 42].map((x, idx) => (
            <g key={x}>
              <rect x={x} y="10" width="12" height="34" fill="#182028" />
              <rect
                x={x + 2}
                y="12"
                width="8"
                height="30"
                fill={idx === 0 ? '#a83c99' : idx === 1 ? '#d952b8' : '#7b32a8'}
              />
              <rect x={x + 3} y="14" width="3" height="26" fill="#ffd6fa" />
              <rect x={x + 1} y="8" width="10" height="4" fill="#cfd8e8" />
            </g>
          ))}
        </>
      );

    // 23. DEEP ACTINIDE BOREHOLE (Lu, Ac, Th, U) — Concrete dome with chevron gantry & glowing green uranium cask
    case 'actinide_shaft':
      return (
        <>
          <rect width="64" height="64" fill="#262c36" />
          <rect y="46" width="64" height="18" fill="#454d59" />
          {/* Concrete Containment Dome */}
          <rect x="10" y="14" width="44" height="36" fill="#182028" />
          <rect x="16" y="8" width="32" height="8" fill="#182028" />
          <rect x="12" y="16" width="40" height="32" fill="#8c98a8" />
          <rect x="18" y="10" width="28" height="8" fill="#b4c0cf" />
          {/* Shielded Doorway & Glowing Emerald Uranium Core Cask */}
          <rect x="22" y="24" width="20" height="24" fill="#182028" />
          <rect x="24" y="26" width="16" height="20" fill="#1b2620" />
          <rect x="27" y="30" width="10" height="14" fill="#2fd65b" />
          <rect x="29" y="32" width="6" height="10" fill="#a8ffbe" />
          {/* Yellow Safety Stripes */}
          <rect x="12" y="42" width="10" height="4" fill="#ffe047" />
          <rect x="42" y="42" width="10" height="4" fill="#ffe047" />
        </>
      );

    // 24. ISOTOPE BREEDER REACTOR (Tc, Pa, Np, Pu) — Heavy-water sphere with bright blue Cherenkov glow & control rods
    case 'isotope_breeder':
      return (
        <>
          <rect width="64" height="64" fill="#162030" />
          <rect y="50" width="64" height="14" fill="#2c3d54" />
          {/* Vertical Control Rod Actuators */}
          <rect x="22" y="4" width="4" height="16" fill="#d99a26" />
          <rect x="30" y="2" width="4" height="18" fill="#ffe066" />
          <rect x="38" y="4" width="4" height="16" fill="#d99a26" />
          {/* Reactor Core Vessel */}
          <rect x="12" y="16" width="40" height="36" fill="#182028" />
          <rect x="14" y="18" width="36" height="32" fill="#5e738c" />
          <rect x="16" y="18" width="10" height="32" fill="#8fa6c2" />
          {/* Bright Blue Cherenkov Radiation Core Window */}
          <rect x="20" y="24" width="24" height="20" fill="#182028" />
          <rect x="22" y="26" width="20" height="16" fill="#1478e8" />
          <rect x="25" y="28" width="14" height="12" fill="#52c8ff" />
          <rect x="28" y="31" width="8" height="6" fill="#ffffff" />
        </>
      );

    // 25. TRANSURANIC CYCLOTRON (Am, Cm, Bk, Cf) — Twin-D crimson electromagnet ring & mint ion beam
    case 'transuranic_ring':
      return (
        <>
          <rect width="64" height="64" fill="#1c1f33" />
          <rect x="14" y="6" width="36" height="52" fill="#182028" />
          <rect x="6" y="14" width="52" height="36" fill="#182028" />
          <rect x="16" y="8" width="32" height="48" fill="#cc2952" />
          <rect x="8" y="16" width="48" height="32" fill="#cc2952" />
          <rect x="12" y="12" width="40" height="40" fill="#e8436c" />
          {/* Brass Corner Magnets */}
          <rect x="12" y="12" width="8" height="8" fill="#f7ce46" />
          <rect x="44" y="12" width="8" height="8" fill="#f7ce46" />
          <rect x="12" y="44" width="8" height="8" fill="#f7ce46" />
          <rect x="44" y="44" width="8" height="8" fill="#f7ce46" />
          {/* Inner Vacuum Chamber & Plasma Core */}
          <rect x="18" y="18" width="28" height="28" fill="#182028" />
          <rect x="20" y="20" width="24" height="24" fill="#172c3d" />
          <rect x="24" y="24" width="16" height="16" fill="#2fd6a3" />
          <rect x="28" y="28" width="8" height="8" fill="#ffffff" />
          {/* Cardinal Beam Injectors */}
          <rect x="30" y="10" width="4" height="12" fill="#6ae8fc" />
          <rect x="30" y="42" width="4" height="12" fill="#6ae8fc" />
          <rect x="10" y="30" width="12" height="4" fill="#6ae8fc" />
          <rect x="42" y="30" width="12" height="4" fill="#6ae8fc" />
        </>
      );

    // 26. HEAVY ACTINIDE COLLIDER (Es, Fm, Md, No) — Intersecting figure-8 twin rings with collision flash
    case 'fermium_collider':
      return (
        <>
          <rect width="64" height="64" fill="#1a162b" />
          {/* Left Ring */}
          <rect x="4" y="16" width="28" height="32" fill="#182028" />
          <rect x="6" y="18" width="24" height="28" fill="#c2235b" />
          <rect x="11" y="23" width="14" height="18" fill="#1a162b" />
          {/* Right Ring */}
          <rect x="32" y="16" width="28" height="32" fill="#182028" />
          <rect x="34" y="18" width="24" height="28" fill="#2968b8" />
          <rect x="39" y="23" width="14" height="18" fill="#1a162b" />
          {/* Central Collision Starburst */}
          <rect x="24" y="24" width="16" height="16" fill="#ffe066" />
          <rect x="28" y="18" width="8" height="28" fill="#6ae8fc" />
          <rect x="18" y="28" width="28" height="8" fill="#ff70a6" />
          <rect x="28" y="28" width="8" height="8" fill="#ffffff" />
        </>
      );

    // 27. RUTHERFORDIUM BEAMLINE (Lr, Rf, Db, Sg) — Perspective superconducting linear accelerator tunnel
    case 'transactinide_1':
      return (
        <>
          <rect width="64" height="64" fill="#141a29" />
          {/* Concentric Perspective RF Accelerator Rings */}
          <rect x="4" y="8" width="56" height="48" fill="#4f295c" />
          <rect x="10" y="14" width="44" height="36" fill="#1d2238" />
          <rect x="16" y="18" width="32" height="28" fill="#8f2460" />
          <rect x="21" y="22" width="22" height="20" fill="#141a29" />
          <rect x="25" y="25" width="14" height="14" fill="#42d6e8" />
          {/* Blazing Ion Beam down the center */}
          <rect x="29" y="29" width="6" height="6" fill="#ffffff" />
          <rect x="0" y="30" width="64" height="4" fill="#6ae8fc" opacity="0.7" />
          <rect x="20" y="31" width="24" height="2" fill="#ffffff" />
          {/* Gold RF Cavity Coils */}
          <rect x="12" y="8" width="6" height="8" fill="#f7ce46" />
          <rect x="46" y="8" width="6" height="8" fill="#f7ce46" />
          <rect x="12" y="48" width="6" height="8" fill="#f7ce46" />
          <rect x="46" y="48" width="6" height="8" fill="#f7ce46" />
        </>
      );

    // 28. HASSIUM SYNCHROTRON (Bh, Hs, Mt, Ds) — Octagonal golden dipole storage ring with light beamlines
    case 'transactinide_2':
      return (
        <>
          <rect width="64" height="64" fill="#18172b" />
          {/* Tangential Synchrotron Beamlines */}
          <rect x="4" y="14" width="56" height="3" fill="#ff70a6" />
          <rect x="4" y="47" width="56" height="3" fill="#6ae8fc" />
          {/* Octagonal Storage Ring */}
          <rect x="14" y="10" width="36" height="44" fill="#182028" />
          <rect x="10" y="14" width="44" height="36" fill="#182028" />
          <rect x="16" y="12" width="32" height="40" fill="#91175c" />
          <rect x="12" y="16" width="40" height="32" fill="#91175c" />
          <rect x="20" y="20" width="24" height="24" fill="#18172b" />
          {/* 4 Golden Bending Dipoles */}
          <rect x="26" y="10" width="12" height="8" fill="#f7ce46" />
          <rect x="26" y="46" width="12" height="8" fill="#f7ce46" />
          <rect x="10" y="26" width="8" height="12" fill="#f7ce46" />
          <rect x="46" y="26" width="8" height="12" fill="#f7ce46" />
          {/* Glowing Orbit */}
          <rect x="26" y="26" width="12" height="12" fill="#ff5c93" />
          <rect x="29" y="29" width="6" height="6" fill="#ffffff" />
        </>
      );

    // 29. SUPERHEAVY ION FORGE (Rg, Cn, Nh, Fl) — Twin plasma injectors firing onto spinning gold target foil
    case 'superheavy_1':
      return (
        <>
          <rect width="64" height="64" fill="#1b1429" />
          {/* Left & Right Plasma Cannon Injectors */}
          <rect x="2" y="22" width="18" height="20" fill="#182028" />
          <rect x="4" y="24" width="14" height="16" fill="#6e329c" />
          <rect x="6" y="26" width="10" height="4" fill="#b87dff" />
          <rect x="44" y="22" width="18" height="20" fill="#182028" />
          <rect x="46" y="24" width="14" height="16" fill="#6e329c" />
          <rect x="48" y="26" width="10" height="4" fill="#b87dff" />
          {/* Twin Plasma Beams */}
          <rect x="18" y="29" width="28" height="6" fill="#38e4ae" />
          <rect x="18" y="31" width="28" height="2" fill="#ffffff" />
          {/* Spinning Gold Target Foil Disc */}
          <rect x="26" y="10" width="12" height="44" fill="#182028" />
          <rect x="28" y="12" width="8" height="40" fill="#f7ce46" />
          <rect x="30" y="14" width="4" height="36" fill="#fff7b8" />
          {/* Fusion Spark */}
          <rect x="25" y="25" width="14" height="14" fill="#ff5c93" />
          <rect x="29" y="29" width="6" height="6" fill="#ffffff" />
        </>
      );

    // 30. ISLAND-OF-STABILITY RING (Mc, Lv, Ts, Og) — Pinnacle triple-ring prismatic toroidal collider
    case 'superheavy_2':
      return (
        <>
          <rect width="64" height="64" fill="#120f24" />
          {/* Starfield dots */}
          <rect x="6" y="6" width="2" height="2" fill="#ffe066" />
          <rect x="56" y="8" width="2" height="2" fill="#6ae8fc" />
          <rect x="8" y="54" width="2" height="2" fill="#ff70d6" />
          <rect x="54" y="56" width="2" height="2" fill="#62f598" />
          {/* Outer Violet Containment Ring */}
          <rect x="6" y="6" width="52" height="52" fill="#182028" />
          <rect x="8" y="8" width="48" height="48" fill="#5d1a75" />
          <rect x="12" y="12" width="40" height="40" fill="#141329" />
          {/* Mid Gold-Cyan Superconducting Ring */}
          <rect x="14" y="14" width="36" height="36" fill="#f7ce46" />
          <rect x="18" y="18" width="28" height="28" fill="#141329" />
          {/* Inner Mint-Magenta Plasma Ring */}
          <rect x="20" y="20" width="24" height="24" fill="#38e4ae" />
          <rect x="24" y="24" width="16" height="16" fill="#ff5c93" />
          {/* Prismatic Island-of-Stability Core */}
          <rect x="27" y="27" width="10" height="10" fill="#ffffff" />
          {/* Cardinal Energy Conduits */}
          <rect x="30" y="2" width="4" height="14" fill="#6ae8fc" />
          <rect x="30" y="48" width="4" height="14" fill="#6ae8fc" />
          <rect x="2" y="30" width="14" height="4" fill="#ffe066" />
          <rect x="48" y="30" width="14" height="4" fill="#ffe066" />
        </>
      );
  }
}
