---
title: "现代Spring Boot应用安全基石：从零实现JWT认证"
date: 2025-10-13
updated: 2025-10-13
description: "详细介绍如何在Spring Boot 3项目中整合Spring Security 6，从零开始构建一套完整、安全、生产级的JWT认证系统。"
tags: ["Java","Spring Security","JWT","后端开发","安全"]
category: "后端技术"
type: note
draft: false
cover: "/image/covers/spring-security-jwt-authentication-guide.svg"
---
## 前言

在现代Web应用特别是前后端分离的SPA（单页应用）架构中，基于Token的认证机制已成为事实标准，而JWT（JSON Web Token）则是其中的佼佼者。与传统的Session认证相比，JWT提供了无状态、跨域友好、易于扩展的优势。本文将详细介绍如何在Spring Boot 3项目中，整合Spring Security 6，从零开始构建一套完整、安全、生产级的JWT认证系统。

## 核心依赖与概念

在开始编码之前，我们需要在`pom.xml`中引入必要的依赖。我们将使用`jjwt`库，这是一个非常流行的Java JWT实现。

```xml
<!-- Spring Boot Security Starter -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>

<!-- JJWT for JWT creation and validation -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.12.3</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>
```

## JWT认证流程

整个认证流程分为两大步：**登录颁发Token** 和 **请求校验Token**。

1.  **登录**：用户提供用户名和密码。服务器验证通过后，生成一个包含用户信息（如用户ID、角色）和过期时间的JWT，并将其返回给客户端。
2.  **后续请求**：客户端在之后的所有请求中，将JWT放入HTTP的`Authorization`头（通常以`Bearer <token>`的形式）一并发送。
3.  **验证**：服务器端的过滤器会拦截每个请求，解析`Authorization`头，验证JWT的签名和时效性。如果验证通过，就将用户信息存入Spring Security的上下文，授权后续操作。

```mermaid
sequenceDiagram
    participant Client as 客户端
    participant Server as Spring Boot后端
    participant SecurityFilter as JWT认证过滤器
    
    Client->>Server: 1. POST /api/login (用户名, 密码)
    Server-->>Client: 2. 返回 JWT
    
    Note over Client, SecurityFilter: 后续所有需要认证的API请求
    
    Client->>SecurityFilter: 3. GET /api/data (Header: Authorization: Bearer JWT)
    SecurityFilter->>SecurityFilter: 4. 验证JWT签名和过期时间
    alt Token有效
        SecurityFilter->>Server: 5. 授权访问, 处理请求
        Server-->>Client: 6. 返回数据
    else Token无效
        SecurityFilter-->>Client: 6. 拒绝访问 (401 Unauthorized)
    end
```

## 代码实现

我们将通过创建三个核心组件来实现这套机制：`JwtTokenUtil`、`JwtAuthenticationFilter` 和 `SecurityConfig`。

### 1. `JwtTokenUtil`: JWT的“瑞士军刀”

这个工具类负责所有与JWT生成、解析和验证相关的底层操作。

**核心功能**:
-   **生成Token**: 根据用户信息创建一个新的JWT。
-   **解析Token**: 从JWT中提取信息，如用户名（`subject`）和自定义声明（`claims`）。
-   **验证Token**: 检查JWT的签名是否正确，以及是否在有效期内。

```java
// src/main/java/com/example/util/JwtTokenUtil.java
@Component
public class JwtTokenUtil {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private Long expiration;

    private SecretKey getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(this.secret);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String getUsernameFromToken(String token) {
        return getClaimFromToken(token, Claims::getSubject);
    }

    public <T> T getClaimFromToken(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = getAllClaimsFromToken(token);
        return claimsResolver.apply(claims);
    }

    private Claims getAllClaimsFromToken(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public Boolean isTokenExpired(String token) {
        final Date expirationDate = getExpirationDateFromToken(token);
        return expirationDate.before(new Date());
    }
    
    public Date getExpirationDateFromToken(String token) {
        return getClaimFromToken(token, Claims::getExpiration);
    }

    public String generateToken(UserDetails userDetails) {
        Map<String, Object> claims = new HashMap<>();
        // 你可以在这里添加自定义的claims, 比如角色
        // claims.put("roles", userDetails.getAuthorities().stream()...);
        return doGenerateToken(claims, userDetails.getUsername());
    }

    private String doGenerateToken(Map<String, Object> claims, String subject) {
        return Jwts.builder()
                .claims(claims)
                .subject(subject)
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + expiration * 1000))
                .signWith(getSigningKey(), Jwts.SIG.HS512)
                .compact();
    }

    public Boolean validateToken(String token, UserDetails userDetails) {
        final String username = getUsernameFromToken(token);
        return (username.equals(userDetails.getUsername()) && !isTokenExpired(token));
    }
}
```

**`application.yml` 配置**:
```yaml
jwt:
  # 生产环境中必须使用环境变量或配置中心来管理此密钥
  secret: c2VjcmV0LWtleS1mb3Itand0LXNwcmluZy1ib290LWFwcGxpY2F0aW9uLXRoYXQtaXMtYXR0bGVhc3QtMjU2LWJpdHMtbG9uZw==
  expiration: 86400 # 24 hours in seconds
```
> **安全提示**：`jwt.secret`必须是一个足够长且随机的Base64编码字符串。你可以使用在线工具生成一个256位或512位的密钥。

### 2. `JwtAuthenticationFilter`: 请求的“安全门”

这个过滤器是JWT认证机制的核心，它继承自`OncePerRequestFilter`，确保每个请求只被过滤一次。它会在所有需要认证的请求到达Controller之前，对Token进行验证。

```java
// src/main/java/com/example/filter/JwtAuthenticationFilter.java
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final UserDetailsService userDetailsService;
    private final JwtTokenUtil jwtTokenUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        final String requestTokenHeader = request.getHeader("Authorization");

        String username = null;
        String jwtToken = null;

        if (requestTokenHeader != null && requestTokenHeader.startsWith("Bearer ")) {
            jwtToken = requestTokenHeader.substring(7);
            try {
                username = jwtTokenUtil.getUsernameFromToken(jwtToken);
            } catch (IllegalArgumentException e) {
                logger.warn("Unable to get JWT Token");
            } catch (ExpiredJwtException e) {
                logger.warn("JWT Token has expired");
            }
        } else {
            logger.warn("JWT Token does not begin with Bearer String");
        }

        // Token验证通过
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);
            if (jwtTokenUtil.validateToken(jwtToken, userDetails)) {
                UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(
                        userDetails, null, userDetails.getAuthorities());
                authenticationToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                
                // 将认证信息设置到Security上下文中
                SecurityContextHolder.getContext().setAuthentication(authenticationToken);
            }
        }
        chain.doFilter(request, response);
    }
}
```

### 3. `SecurityConfig`: 安全规则的“总指挥”

这是Spring Security的配置中心。在这里，将所有组件整合在一起，定义哪些URL需要保护，哪些可以公开访问，并指定我们的JWT过滤器在何时执行。

```java
// src/main/java/com/example/config/SecurityConfig.java
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final UserDetailsService userDetailsService;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable) // 禁用CSRF保护
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/login", "/api/auth/register").permitAll() // 公开访问的端点
                .requestMatchers("/api/admin/**").hasRole("ADMIN") // 需要ADMIN角色的端点
                .anyRequest().authenticated() // 其他所有请求都需要认证
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS) // 设置为无状态会话
            )
            .authenticationProvider(authenticationProvider())
            // 在UsernamePasswordAuthenticationFilter之前添加JWT过滤器
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
    
    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
```
**关键配置解读**:
-   `csrf(AbstractHttpConfigurer::disable)`: 对于使用Token认证的无状态API，通常建议禁用CSRF保护。
-   `sessionCreationPolicy(SessionCreationPolicy.STATELESS)`: 这是JWT认证的核心，它告诉Spring Security不要创建或使用HTTP Session。
-   `addFilterBefore(...)`: 将我们的`JwtAuthenticationFilter`添加到过滤器链中的正确位置，确保它在处理用户名密码认证之前执行。

## 结论

通过以上步骤，成功地为Spring Boot应用构建了一套健壮的JWT认证系统。这套系统不仅遵循了现代Web安全最佳实践，实现了无状态认证，而且通过合理的模块化设计，具备良好的可维护性和扩展性。开发者可以基于此架构，轻松地添加角色权限控制、Token刷新、黑名单等高级功能，为应用提供坚实的安全保障。
