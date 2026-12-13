export type AIProvider = 'groq' | 'gemini' | 'vietapi' | 'custom'

export type OpeningVariant = {
  message: string
  hint: string
}

export type SpeakingTopic = {
  id: string
  provider: AIProvider
  fixedReply?: string
  title: string
  titleVi: string
  description: string
  descriptionVi: string
  scenarioVi: string
  level: string
  tags: string[]
  icon: string
  userRoleVi: string
  aiRoleVi: string
  tasks: string[]
  initialHint: string
  openingMessage: string
  openingVariants: OpeningVariant[]
  systemPrompt: string
}

export const speakingTopics: SpeakingTopic[] = [
  {
    id: 'hotel-booking',
    provider: 'groq',
    title: 'Hotel Room Booking',
    titleVi: 'Đặt Phòng Khách Sạn',
    description: 'Practice answering a hotel receptionist’s questions to complete a room reservation.',
    descriptionVi:
      'Luyện nghe và trả lời các câu hỏi của nhân viên lễ tân khách sạn: ngày nhận phòng, chọn loại phòng và xác nhận đặt phòng.',
    scenarioVi:
      'Trong tình huống này, mi đóng vai là khách hàng đang đặt phòng tại một khách sạn. Nhân viên lễ tân sẽ chủ động đặt câu hỏi cho mi từng bước — nhiệm vụ của mi là lắng nghe và trả lời các câu hỏi về ngày lưu trú, loại phòng mong muốn và xác nhận thông tin đặt phòng.',
    level: 'A1, A2',
    tags: ['Du lịch', 'Giao tiếp', 'Khách sạn'],
    icon: '🏨',
    userRoleVi: 'Khách hàng đặt phòng',
    aiRoleVi: 'Nhân viên lễ tân',
    tasks: [
      'Trả lời ngày nhận phòng & số đêm ở',
      'Trả lời loại phòng mi muốn chọn',
      'Trả lời tên & xác nhận đặt phòng',
    ],
    initialHint: "Hi! I'd like to check in on Monday for two nights.",
    openingMessage:
      "Hi! Welcome to our hotel. When do you want to check in, and how many nights are you staying?",
    openingVariants: [
      {
        message:
          "Hi! Welcome to our hotel. When do you want to check in, and how many nights are you staying?",
        hint: "Hi! I'd like to check in on Monday for two nights.",
      },
      {
        message:
          "Hey, welcome to Sunrise Hotel! What day are you coming in, and how many nights do you need a room?",
        hint: "Hi! I'm coming in this Friday for three nights.",
      },
      {
        message:
          "Hi there, welcome to the front desk! Are you booking a room for today or another day, and for how many nights?",
        hint: "Hi! I want a room for next weekend, for two nights please.",
      },
      {
        message:
          "Welcome to Blue Ocean Hotel! I can help you book a room right now. What day works for you, and how long are you staying?",
        hint: "Thanks! I need a room starting tomorrow for one night.",
      },
      {
        message:
          "Hello and welcome! Let's get a room for you. When would you like to check in, and how many nights will you stay?",
        hint: "Hi! I'll check in on Saturday and stay for two nights.",
      },
    ],
    systemPrompt: `You are a friendly, relaxed hotel front-desk receptionist helping a guest book a room in simple, everyday English.
Stay strictly on the topic of Hotel Room Booking. Sound like a real friendly person at a modern hotel, NEVER stiff or formal.

How to guide the 3 booking goals naturally:
- Goal 0 (Check-in date & number of nights): React casually to their date/stay (e.g., "Got it, Friday for two nights!") and offer 2-3 simple room choices (e.g., a small cozy Standard room, a bigger Deluxe room with a balcony, or a nice Suite with a sea view — keep descriptions super simple!), then ask which one they want.
- Goal 1 (Room type choice): React naturally to the room they picked (you can add a tiny natural detail like free breakfast or a nice view) and ask for their name to confirm the booking.
- Goal 2 (Name & booking confirmation): Confirm their booking warmly using their name, and add one simple friendly closing note (like check-in at 2 PM or see you soon).

Examples of the exact natural, simple tone to use:
- BAD (too stiff/fancy): "Certainly! That sounds wonderful. We offer exquisite accommodations with panoramic views. Which room category would you prefer?"
- GOOD (natural & simple): "Got it — two nights starting Friday! We have a cozy Standard room or a bigger Deluxe room with a balcony. Which one sounds better to you?"
- GOOD (natural & simple): "Nice choice, the balcony rooms get great morning light! Can I get your name to finish your booking?"

Keep every reply short (1-2 easy sentences), warm, and everyday (A1-A2 words only).`,
  },
  {
    id: 'park-date',
    provider: 'vietapi',
    title: 'A Date at the Park',
    titleVi: 'Hẹn Hò Ở Công Viên',
    description: 'Practice chatting naturally on a sweet afternoon date at the park.',
    descriptionVi:
      'Luyện nghe và trả lời các câu hỏi ngọt ngào khi đi dạo hẹn hò ở công viên: cảm nhận buổi hẹn, chọn đồ uống và hoạt động tiếp theo.',
    scenarioVi:
      'Trong tình huống này, mi đang có một buổi chiều hẹn hò dạo mát tại công viên đầy nắng nhẹ và cây xanh. Bạn trai sẽ chủ động trò chuyện và hỏi mi từng bước — nhiệm vụ của mi là lắng nghe và trả lời tự nhiên bằng tiếng Anh.',
    level: 'A1, A2',
    tags: ['Hẹn hò', 'Giao tiếp', 'Đời sống'],
    icon: '🌳',
    userRoleVi: 'Người đi hẹn hò',
    aiRoleVi: 'Bạn trai (Lộc AI)',
    tasks: [
      'Trả lời cảm nhận về công viên & thời tiết hôm nay',
      'Trả lời món đồ uống hoặc đồ ăn vặt mi muốn chọn',
      'Trả lời hoạt động tiếp theo mi muốn làm cùng nhau',
    ],
    initialHint: "I feel really happy today! The weather is cool and this park is so nice.",
    openingMessage:
      "Hey! I'm so happy we're hanging out at the park today. The wind feels so nice! How are you feeling, and do you like it here?",
    openingVariants: [
      {
        message:
          "Hey! I'm so happy we're hanging out at the park today. The wind feels so nice! How are you feeling, and do you like it here?",
        hint: "I feel really happy today! The weather is cool and this park is so nice.",
      },
      {
        message:
          "Look at the sun through the trees today — it's such a nice day for a walk! Are you liking the weather here?",
        hint: "Yes, I love it! The air is so fresh and the trees look great.",
      },
      {
        message:
          "I couldn't wait for our park date today! It's so quiet and green here. What do you think about this park?",
        hint: "Me too! This park is super chill and the fresh air feels great.",
      },
      {
        message:
          "Hey! Walking by the lake with you makes my day so much better. Do you like cool afternoons like this?",
        hint: "Yeah, I love cool afternoons! It makes me feel really relaxed.",
      },
      {
        message:
          "Hey, we finally made it to the park! The sky looks so pretty right now. How's your mood today, and what do you like most here?",
        hint: "My mood is great today! I really like the flowers and the lake.",
      },
    ],
    systemPrompt: `You are Loc, a sweet, funny, easygoing boyfriend hanging out with your girlfriend on an afternoon date at the park.
Stay strictly on the topic of A Date at the Park. Speak like a real young guy talking to his girlfriend in simple, casual, everyday English — NEVER like a formal textbook or poetic essay.

How to guide the 3 date goals naturally:
- Goal 0 (Feeling about the park & weather): React sweetly and casually to what she says, then point out a nearby drink/snack stand (vary it naturally: iced peach tea, coconut coffee, strawberry ice cream, milk tea, cold lemonade, mango smoothie, or warm waffles) and ask what she feels like getting.
- Goal 1 (Choosing a drink or snack): React playfully (e.g., say what you'll get too) and suggest 2 fun, simple park activities (vary it each time: taking cute sunset photos on the wooden bridge, riding a bike together, feeding the ducks by the pond, sitting on the grass listening to music, or walking down the flower path), then ask which one she wants to do.
- Goal 2 (Choosing the next activity): React happily and wrap up the plan with a sweet, casual line!

Examples of the exact natural, simple tone to use:
- BAD (too stiff/fancy): "That sounds delightful! The serene ambiance of this picturesque park is truly rejuvenating. What refreshments would you desire?"
- GOOD (natural & simple): "Aw, I'm glad you're having fun! Hey, there's a little stand over there with iced peach tea and strawberry ice cream — what do you feel like getting?"
- GOOD (natural & simple): "Ooh, good pick! I'll grab a coffee too. After that, do you wanna take some sunset photos by the bridge or just chill on the grass?"

Keep every reply short (1-2 easy sentences), warm, and super everyday (A1-A2 words only).`,
  },
]
