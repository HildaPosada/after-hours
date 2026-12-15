const cases = [
  {
    id: "lens",
    title: "The Vanishing Lens",
    time: "22:18",
    heading: ["The Vanishing", "Lens."],
    premise:
      "The Meridian Lens is gone. Three people were inside when the storm hit, and their stories don’t line up.",
    briefing:
      "The observatory closed to visitors at 22:00. At 22:18, the curator reported the Meridian Lens missing. Compare a witness’s claim with a record, then bring the contradiction back to the witness.",
    question: ["Who moved the lens?", "Why did they move it?"],
    motives: [
      ["sale", "To sell it"],
      ["repair", "To protect it from a leak"],
      ["photo", "To photograph it privately"],
    ],
    answer: ["eli", "repair"],
    proof: ["transfer", "leak"],
    solution:
      "Eli moved the lens to protect it from the leak. The signed transfer slip puts the lens in the dry store, and the maintenance alert explains why it had to be moved.",
    witnesses: [
      {
        id: "mara",
        mark: "MV",
        title: "Mara Vale",
        subtitle: "Curator",
        account:
          "I put the lens in the display at nine. At quarter past ten, I heard the loading bell. I assumed someone had taken it out to the street.",
        topics: [
          {
            ask: "Did you actually see the door open?",
            keys: ["bell", "door", "street", "outside", "opened", "saw"],
            reply:
              "I heard the bell from the stairwell. I couldn’t see the door.",
          },
          {
            ask: "When did you last handle the lens?",
            keys: ["display", "handle", "last", "put", "time", "nine"],
            reply: "At nine. I set the lens on the plinth myself.",
          },
        ],
        challenge: {
          evidence: "gate",
          unlock: "transfer",
          reply:
            "You’re right. I heard the bell and filled in the rest. If the trolley stayed inside, check the dry store. The attendant signs a slip for every delivery.",
        },
      },
      {
        id: "eli",
        mark: "EM",
        title: "Eli Mercer",
        subtitle: "Night technician",
        account:
          "I signed out the padded trolley for the roof crew. When I got back from the west hall, the glass case was already empty.",
        topics: [
          {
            ask: "Why did you sign out the trolley?",
            keys: ["trolley", "roof", "crew", "signed"],
            reply:
              "The roof crew needed the padded trolley. My initials will be on the sign-out sheet.",
          },
          {
            ask: "Where did you go afterward?",
            keys: ["where", "went", "afterward", "hall"],
            reply:
              "I came back through the west hall. The display was empty when I passed it.",
          },
        ],
      },
      {
        id: "nora",
        mark: "NF",
        title: "Nora Finch",
        subtitle: "Photographer",
        account:
          "I asked to photograph the lens, but Mara said no. When I packed up, I saw the trolley turn toward the dry store. I never saw it reach the loading door.",
        topics: [
          {
            ask: "Which way did the trolley go?",
            keys: ["trolley", "went", "turn", "store", "way"],
            reply:
              "It turned down the west hall. I could see the handle, but the cargo was covered.",
          },
          {
            ask: "Did you take any photographs?",
            keys: ["photos", "photo", "camera", "photograph", "pictures"],
            reply:
              "Only the west hall. My last frame shows the trolley under a cover.",
          },
        ],
      },
    ],
    evidence: [
      {
        id: "gate",
        mark: "01",
        title: "Loading door log",
        subtitle: "Security system",
        account:
          "22:15 — Loading bell activated. Door remained locked. No authorized opening between 21:00 and 22:30.",
        detail: "The bell can ring while the door stays locked.",
      },
      {
        id: "transfer",
        mark: "02",
        title: "Transfer slip",
        subtitle: "Dry store intake",
        account:
          "22:16 — Item received: Meridian Lens. Origin: Rotunda display. Delivered by: Eli Mercer. Container: padded trolley.",
        detail: "This slip is signed by the dry store attendant.",
      },
      {
        id: "leak",
        mark: "03",
        title: "Maintenance alert",
        subtitle: "Facilities dispatch",
        account:
          "22:12 — Water dripping above the rotunda display. Priority action: move the Meridian Lens to the dry store immediately.",
        detail: "The alert was sent to the night technician.",
      },
      {
        id: "photos",
        mark: "04",
        title: "Contact sheet",
        subtitle: "Photographer’s camera",
        account:
          "22:12–22:17 — Five photos from the west hall. The trolley is visible in the last frame. Its cargo is under a cover.",
        detail:
          "The camera stayed in the hall. None of the photos reveal what was on the trolley.",
      },
    ],
  },
  {
    id: "signal",
    title: "The Midnight Signal",
    time: "00:04",
    heading: ["The Midnight", "Signal."],
    premise:
      "The observatory’s signal lamp went dark. Two witnesses swear they saw opposite things. Both might be right.",
    briefing:
      "At midnight, the observatory was due to signal the festival. One witness saw the lamp lit. Another saw it dark. Check when they looked before deciding whose story fits.",
    question: ["Who switched off the lamp?", "Why did they switch it off?"],
    motives: [
      ["test", "The scheduled lamp test ended"],
      ["fault", "The lamp failed"],
      ["prank", "To interrupt the festival"],
    ],
    answer: ["eli", "test"],
    proof: ["switch", "schedule"],
    solution:
      "Both witnesses told the truth about different times. Nora saw the lamp at 23:58. Mara checked after midnight. Eli switched it off at 00:01 when the scheduled test ended.",
    witnesses: [
      {
        id: "nora",
        mark: "NF",
        title: "Nora Finch",
        subtitle: "Photographer",
        account:
          "The lamp was definitely on. I have a photo. I left before midnight and didn’t see the signal go out.",
        topics: [
          {
            ask: "When did you take the photo?",
            keys: ["photo", "camera", "picture", "when", "time", "clock"],
            reply:
              "Before midnight. The timestamp on the photo will give you the minute.",
          },
          {
            ask: "Did you see anyone turn it off?",
            keys: ["off", "person", "turn", "switch", "saw"],
            reply: "No. I left the room with the lamp still on.",
          },
        ],
      },
      {
        id: "mara",
        mark: "MV",
        title: "Mara Vale",
        subtitle: "Curator",
        account:
          "It was dark when I looked. I heard the midnight chime on the stairs, so I assumed the lamp had never lit.",
        topics: [
          {
            ask: "When did you reach the dome?",
            keys: ["when", "time", "chime", "stairs", "dome"],
            reply:
              "After the midnight chime. I stopped by the landing before I reached the dome.",
          },
          {
            ask: "Could the lamp have been on earlier?",
            keys: ["on", "earlier", "lit", "before"],
            reply:
              "I didn’t see it before midnight. I only know it was dark when I arrived.",
          },
        ],
        challenge: {
          evidence: "photo",
          unlock: "switch",
          reply:
            "23:58. That’s before I got there. We were both looking at different moments. Check the switch register. It records every manual change.",
        },
      },
      {
        id: "eli",
        mark: "EM",
        title: "Eli Mercer",
        subtitle: "Night technician",
        account:
          "The lamp was working when I checked it. I followed the schedule. If you want to know who flipped the switch, look at the register.",
        topics: [
          {
            ask: "Was there a fault with the lamp?",
            keys: ["fault", "failed", "broken", "power", "working"],
            reply: "No fault came up during my check.",
          },
          {
            ask: "Where is the test schedule?",
            keys: ["schedule", "test", "ordered", "order"],
            reply:
              "Facilities posted the test order next to the dome controls.",
          },
        ],
      },
    ],
    evidence: [
      {
        id: "photo",
        mark: "01",
        title: "Time-stamped photograph",
        subtitle: "Photographer’s camera",
        account:
          "23:58 — Dome signal lamp visibly lit. Timestamp verified against the observatory clock.",
        detail: "The photograph was taken before the midnight chime.",
      },
      {
        id: "switch",
        mark: "02",
        title: "Switch register",
        subtitle: "Dome control panel",
        account:
          "00:01 — Manual command: OFF. Operator badge: Eli Mercer. No fault flagged.",
        detail:
          "The register distinguishes manual commands from power failures.",
      },
      {
        id: "schedule",
        mark: "03",
        title: "Lamp test order",
        subtitle: "Facilities schedule",
        account:
          "23:55–00:01 — Scheduled signal lamp test. At 00:01, switch off and log the operator.",
        detail: "Signed by the facilities supervisor before the test.",
      },
      {
        id: "arrival",
        mark: "04",
        title: "Dome entry log",
        subtitle: "Staff access",
        account: "00:03 — Dome entry recorded for Mara Vale.",
        detail: "Mara reached the dome five minutes after Nora’s photograph.",
      },
    ],
  },
];
function nightly(seed) {
  const people = ["Mara Vale", "Eli Mercer", "Nora Finch"],
    ids = ["mara", "eli", "nora"];
  const i = seed % 3,
    j = (i + 1) % 3,
    k = (i + 2) % 3;
  const reason = Math.floor(seed / 3) % 3;
  const motives = [
    ["copy", "To copy the star charts"],
    ["save", "To rescue the negatives"],
    ["hide", "To conceal a catalog error"],
  ];
  const plans = [
    "I need private prints of the charts before the exhibition.",
    "Humidity rising. I need to rescue the glass negatives.",
    "I put the wrong date on every plate. I need to hide my mistake.",
  ];
  return {
    id: "archive",
    title: "The Glass Archive",
    time: "02:14",
    premise:
      "A drawer of glass plates has disappeared. Three staff held keys. One clock was wrong.",
    briefing:
      "Find who took the plates and why. Check the clock before trusting a timestamp.",
    question: ["Who took the plates?", "What was their purpose?"],
    motives,
    answer: [ids[i], motives[reason][0]],
    proof: ["receipt", "memo"],
    solution:
      people[i] +
      " collected the plates at 02:04. The matching note explains the decision. " +
      plans[reason],
    witnesses: [j, k, i].map((n, r) => ({
      id: ids[n],
      title: people[n],
      subtitle: ["Curator", "Night technician", "Photographer"][n],
      account: [
        "The archive clock read 02:10 when the drawer left. That was after the shift change.",
        "I changed shifts at 02:06. The drawer was already gone.",
        "I was sorting plates tonight. We all had access to the archive.",
      ][r],
      topics: [
        {
          ask: "What did you see?",
          keys: ["see", "saw", "drawer", "plates"],
          reply: [
            "Just a covered drawer crossing the landing.",
            "Empty rails. No damage to the lock.",
            "A stack of negatives in the archive.",
          ][r],
        },
        {
          ask: "How did you check the time?",
          keys: ["clock", "time", "shift", "when"],
          reply: [
            "The archive clock above the door.",
            "My watch syncs with the tower.",
            "I never looked at the time.",
          ][r],
        },
      ],
      challenge: r
        ? null
        : {
            evidence: "clock",
            unlock: "receipt",
            reply:
              "Six minutes fast? Then it was 02:04. Check the outgoing shift’s collection receipt.",
          },
    })),
    evidence: [
      [
        "clock",
        "Clock inspection",
        "02:00 • Archive clock runs six minutes fast.",
      ],
      [
        "receipt",
        "Collection receipt",
        "02:04 • Drawer 7 · Glass plates · Collected by " + people[i],
      ],
      [
        "memo",
        "Sealed note",
        "Drawer 7 · Signed " + people[i] + " · " + plans[reason],
      ],
      ["shift", "Shift register", "02:06 • Incoming shift signed in."],
    ].map(([id, title, account]) => ({
      id,
      title,
      account,
      detail: "Archive office • Night register",
    })),
  };
}
