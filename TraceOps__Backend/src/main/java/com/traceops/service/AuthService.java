
package com.traceops.service;

import com.traceops.dto.AuthResponse;
import com.traceops.dto.LoginRequest;
import com.traceops.dto.RegisterRequest;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);
}
