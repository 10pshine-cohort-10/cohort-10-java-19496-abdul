public String loginUser(LoginRequest request) {
    User user;

    // 1. Pehle check karein ke user ne Email daala hai ya Phone Number
    if (request.getEmail().contains("@")) {
        // Agar Email hai to sirf Email se dhoondein
        user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));
    } else {
        // Agar Phone number hai to sirf Phone number se dhoondein
        user = userRepository.findByPhoneNumber(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));
    }

    // 2. Password check karein
    if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
        throw new RuntimeException("Invalid email or password");
    }

    return jwtUtil.generateToken(user.getEmail());
}