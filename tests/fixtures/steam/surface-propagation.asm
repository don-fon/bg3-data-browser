; bg3_dx11.exe SHA256 96c77045bd06acf4821a0e3c7a44938b51adba19b41d696289693878177c2791
; slot 0x5ef2080 -> 0x302a6a0
; slot 0x57ea820 -> 0x30505c0
; slot 0x57ea828 -> 0x3050b40
; slot 0x57ea7e8 -> 0x3050de0
; slot 0x57e5808 -> 0x2fb0990
; slot 0x5531398 -> 0x10400f0
; slot 0x57e5278 -> 0x2fa8bd0
; slot 0x57e52a0 -> 0x302b360
; 0x10402ac d3010401
; 0x591e390 000080bf
; 0x591e080 0000c040
; 0x552c3d0 000001020001020000000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000000000000000000000000000000000000000000
; category 2 Ignite [(9, 2, 2), (15, 2, 2)]
; category 5 Electrify [(1, 1, 1)]
; category 6 Electrify [(5, 2, 2)]
; category 8 Ignite [(9, 2, 2), (15, 2, 2)]
; category 9 Ignite [(8, 2, 2), (2, 2, 2)]
; category 13 Electrify [(1, 1, 1)]
; category 14 Electrify [(13, 2, 2)]
; category 15 Ignite [(8, 2, 2), (2, 2, 2)]
; offsets 0x591f300 (0, 1, 1, 1)
; offsets 0x5920010 (0, -1, -1, -1)
; offsets 0x591ffd0 (1, 1, 0, -1)
; offsets 0x591f2e0 (-1, -1, 0, 1)
; 0x5546cb0 SurfaceConcentrationTarget -> 0x5fc3668

; RVA 0x19da80
0019da80 sub rsp, 0x38
0019da84 lea rax, [rip + 0x53a9225]
0019da8b mov edx, 0x4b0
0019da90 mov qword ptr [rsp + 0x20], rax
0019da95 mov rax, qword ptr gs:[0x58]
0019da9e mov dword ptr [rsp + 0x28], 0x1a
0019daa6 mov rcx, qword ptr [rax]
0019daa9 mov eax, dword ptr [rdx + rcx]
0019daac cmp dword ptr [rip + 0x5ef3736], eax
0019dab2 jg 0x19daf9
0019dab4 cmp qword ptr [rip + 0x5ef3734], 0
0019dabc jne 0x19dae6
0019dabe mov rax, qword ptr [rip + 0x5eae773]
0019dac5 movups xmm0, xmmword ptr [rsp + 0x20]
0019daca mov qword ptr [rip + 0x5ef372f], rax
0019dad1 lea rax, [rip + 0x5ef3718]
0019dad8 mov qword ptr [rip + 0x5eae759], rax
0019dadf movups xmmword ptr [rip + 0x5ef370a], xmm0
0019dae6 lea rax, [rip + 0x5ef371b]
0019daed mov qword ptr [rip + 0x5e25b74], rax
0019daf4 add rsp, 0x38
0019daf8 ret

; RVA 0x3029f07
03029f07 mov rax, qword ptr [r15]
03029f0a mov r9d, 0xffff
03029f10 lea r8, [r12 + 0xca]
03029f18 mov rdx, qword ptr [rip + 0x2f99749]
03029f1f mov rcx, r15
03029f22 call qword ptr [rax + 0x198]

; RVA 0x302b877
0302b877 mov rax, qword ptr [rbx]
0302b87a mov r9d, 0xffff
0302b880 lea r8, [rdi + 0xd8]
0302b887 mov rdx, qword ptr [rip + 0x2f97dda]
0302b88e mov rcx, rbx
0302b891 call qword ptr [rax + 0x198]

; RVA 0x2cd036f
02cd036f mov eax, dword ptr [rbx + 0x1bc]
02cd0375 mov dword ptr [rbp + 0x58], eax
02cd0378 mov rcx, qword ptr [rsi + 0xc0]
02cd037f mov rax, qword ptr [rcx]
02cd0382 lea r8, [rbp + 0x58]
02cd0386 mov rdx, qword ptr [rip + 0x32f32db]
02cd038d call qword ptr [rax + 0x98]
02cd0393 mov eax, dword ptr [rbp + 0x58]
02cd0396 test eax, eax
02cd0398 je 0x2cd06d5
02cd039e xor r13d, r13d
02cd03a1 mov r12d, r13d
02cd03a4 test eax, eax
02cd03a6 je 0x2cd06d5
02cd03ac mov r15d, 0xffff
02cd03b2 movabs r14, 0x200000000000034
02cd03bc nop dword ptr [rax]
02cd03c0 mov dword ptr [rbp - 0x30], 0xffffffff
02cd03c7 mov rcx, qword ptr [rsi + 0xc0]
02cd03ce mov rax, qword ptr [rcx]
02cd03d1 lea r8, [rbp - 0x30]
02cd03d5 mov rdx, qword ptr [rip + 0x32f328c]
02cd03dc call qword ptr [rax + 0x80]
02cd03e2 movzx edi, al
02cd03e5 mov ecx, dword ptr [rbp - 0x30]
02cd03e8 cmp ecx, -1
02cd03eb je 0x2cd0408
02cd03ed mov dword ptr [rbp - 0x28], ecx
02cd03f0 mov rcx, qword ptr [rip + 0x337bf29]
02cd03f7 add rcx, 0xc600
02cd03fe lea rdx, [rbp - 0x28]
02cd0402 call 0x4195470
02cd0407 nop
02cd0408 test dil, dil
02cd040b je 0x2cd06c6
02cd0411 mov rcx, qword ptr [rsi + 0xc0]
02cd0418 mov rax, qword ptr [rcx]
02cd041b call qword ptr [rax + 0x40]
02cd041e test al, al
02cd0420 jne 0x2cd0482
02cd0422 mov rax, qword ptr [rbx + 0x1b0]
02cd0429 mov rdi, qword ptr [rax + r12*8]
02cd042d test rdi, rdi
02cd0430 setne byte ptr [rbp + 0x48]
02cd0434 mov rax, qword ptr [rsi]
02cd0437 xor r9d, r9d
02cd043a lea r8, [rbp + 0x48]
02cd043e mov rdx, qword ptr [rip + 0x32fa91b]
02cd0445 mov rcx, rsi
02cd0448 call qword ptr [rax + 0x1a8]
02cd044e cmp byte ptr [rbp + 0x48], 0
02cd0452 je 0x2cd06af
02cd0458 mov rax, qword ptr [rsi]
02cd045b mov r9d, r15d
02cd045e lea r8, [rdi + 0x30]
02cd0462 lea rdx, [rip + 0x321c93f]
02cd0469 mov rcx, rsi
02cd046c call qword ptr [rax + 0x198]
02cd0472 mov r8, rsi
02cd0475 mov rdx, rdi

; RVA 0x1039ff6
01039ff6 lea rax, [rip + 0x44f7393]
01039ffd mov qword ptr [rsi], rax
0103a000 mov dword ptr [rsi + 0x48], r15d
0103a004 mov dword ptr [rsi + 0x4c], 0xbf800000
0103a00b mov dword ptr [rsi + 0x50], r13d
0103a00f mov dword ptr [rsi + 0x54], 0xbf800000
0103a016 mov word ptr [rsi + 0x58], 0
0103a01c jmp 0x103a021
0103a01e mov rsi, r13

; RVA 0x10400f0
010400f0 mov qword ptr [rsp + 8], rbx
010400f5 mov qword ptr [rsp + 0x18], rsi
010400fa push rdi
010400fb sub rsp, 0x50
010400ff movaps xmmword ptr [rsp + 0x40], xmm6
01040104 mov rdi, rdx
01040107 mov rbx, rcx
0104010a xor esi, esi
0104010c mov dword ptr [rsp + 0x20], esi
01040110 call 0x1039370
01040115 mov rdx, qword ptr [rdi]
01040118 mov rcx, qword ptr [rdi + 8]
0104011c sub rcx, rdx
0104011f sar rcx, 4
01040123 dec ecx
01040125 cmp ecx, 5
01040128 ja 0x104028b
0104012e movsxd rax, ecx
01040131 lea r8, [rip - 0x1040138]
01040138 mov ecx, dword ptr [r8 + rax*4 + 0x10402a4]
01040140 add rcx, r8
01040143 xorps xmm6, xmm6
01040146 jmp rcx
01040148 lea rcx, [rdx + 0x50]
0104014c cmp dword ptr [rcx + 8], esi
0104014f jne 0x104015c
01040151 xor ecx, ecx
01040153 mov al, 1
01040155 mov word ptr [rsp + 0x68], cx
0104015a jmp 0x1040190
0104015c lea rax, [rip + 0x44ef905]
01040163 mov qword ptr [rsp + 0x28], rax
01040168 mov dword ptr [rsp + 0x30], 4
01040170 lea rdx, [rsp + 0x28]
01040175 call 0x4148b40
0104017a mov word ptr [rsp + 0x69], si
0104017f test eax, eax
01040181 jne 0x104018a
01040183 mov byte ptr [rsp + 0x68], 1
01040188 jmp 0x1040190
0104018a xor al, al
0104018c mov byte ptr [rsp + 0x68], al
01040190 mov byte ptr [rsp + 0x6a], al
01040194 lea rcx, [rsp + 0x68]
01040199 test al, al
0104019b cmovne rcx, rsi
0104019f test rcx, rcx
010401a2 je 0x10401a9
010401a4 movzx eax, byte ptr [rcx]
010401a7 jmp 0x10401ab
010401a9 xor al, al
010401ab mov byte ptr [rbx + 0x59], al
010401ae xorps xmm2, xmm2
010401b1 mov edx, 4
010401b6 mov rcx, rdi
010401b9 call 0x10435c0
010401be movss dword ptr [rbx + 0x50], xmm0
010401c3 mov edx, 3
010401c8 mov rcx, rdi
010401cb call 0x1043670
010401d0 mov byte ptr [rbx + 0x58], al
010401d3 mov r8, qword ptr [rdi]
010401d6 add r8, 0x20
010401da mov dword ptr [rsp + 0x68], 0xffffffff
010401e2 mov dword ptr [rsp + 0x20], 1
010401ea cmp qword ptr [r8], 0
010401ee je 0x1040219
010401f0 cmp dword ptr [r8 + 8], 0
010401f5 je 0x1040219
010401f7 mov rcx, qword ptr [rip + 0x500c122]
010401fe add rcx, 0xc600
01040205 lea rdx, [rsp + 0x24]
0104020a call 0x4195070
0104020f mov esi, dword ptr [rsp + 0x24]
01040213 mov dword ptr [rsp + 0x68], esi
01040217 jmp 0x1040226
01040219 mov dword ptr [rsp + 0x68], 0xffffffff
01040221 mov esi, 0xffffffff
01040226 mov eax, dword ptr [rbx + 0x48]
01040229 cmp eax, -1
0104022c je 0x104024a
0104022e mov dword ptr [rsp + 0x24], eax
01040232 mov rcx, qword ptr [rip + 0x500c0e7]
01040239 add rcx, 0xc600
01040240 lea rdx, [rsp + 0x24]
01040245 call 0x4195470
0104024a mov dword ptr [rbx + 0x48], esi
0104024d xorps xmm2, xmm2
01040250 mov edx, 1
01040255 mov rcx, rdi
01040258 call 0x10435c0
0104025d comiss xmm6, xmm0
01040260 jbe 0x104026c
01040262 movss xmm0, dword ptr [rip + 0x48de126]
0104026a jmp 0x1040274
0104026c mulss xmm0, dword ptr [rip + 0x48dde0c]
01040274 movss dword ptr [rbx + 0x54], xmm0
01040279 xorps xmm2, xmm2
0104027c xor edx, edx
0104027e mov rcx, rdi
01040281 call 0x10435c0
01040286 movss dword ptr [rbx + 0x4c], xmm0

; RVA 0x36daabd
036daabd movss xmm6, dword ptr [rsi + 0x54]
036daac2 mov rax, qword ptr [r15]
036daac5 mov qword ptr [rbp - 0x60], rax
036daac9 lea rdx, [rbp - 0x60]
036daacd mov rcx, qword ptr [rip + 0x291691c]
036daad4 mov rcx, qword ptr [rcx + 0x2b0]
036daadb call 0x110cc00
036daae0 lea rcx, [r14 + 0xe8]
036daae7 movaps xmm2, xmm6
036daaea mov rdx, rax
036daaed call 0x36d4e60
036daaf2 mov rax, qword ptr [rip + 0x29617df]
036daaf9 mov rcx, qword ptr [rax + 0x90]
036dab00 mov rdx, qword ptr [rcx + 0xa8]
036dab07 mov r8, qword ptr [r14 + 0x38]
036dab0b mov eax, dword ptr [r14 + 0xc]
036dab0f lea r9, [r14 + 0xb8]
036dab16 mov rcx, qword ptr [rip + 0x2924d3b]
036dab1d mov qword ptr [rsp + 0x58], rcx
036dab22 mov qword ptr [rsp + 0x50], rdx
036dab27 mov qword ptr [rsp + 0x48], r8
036dab2c mov dword ptr [rsp + 0x40], eax
036dab30 lea rax, [r14 + 0x2c0]
036dab37 mov qword ptr [rsp + 0x38], rax
036dab3c lea rax, [r14 + 0x110]
036dab43 mov qword ptr [rsp + 0x30], rax
036dab48 mov qword ptr [rsp + 0x28], r9
036dab4d movss dword ptr [rsp + 0x20], xmm0
036dab53 mov r9, r13
036dab56 mov r8, r15
036dab59 mov rdx, rsi
036dab5c lea rcx, [rbp + 0x2e0]
036dab63 call 0x37daa00

; RVA 0x36d4e60
036d4e60 mov qword ptr [rsp + 0x10], rbx
036d4e65 push rdi
036d4e66 sub rsp, 0x40
036d4e6a movaps xmmword ptr [rsp + 0x30], xmm6
036d4e6f movaps xmm6, xmm2
036d4e72 mov rbx, rdx
036d4e75 mov rdi, rcx
036d4e78 test rdx, rdx
036d4e7b je 0x36d4fe6
036d4e81 cmp dword ptr [rdx + 8], 0
036d4e85 je 0x36d4ec7
036d4e87 call 0x40f80f0
036d4e8c xor edx, edx
036d4e8e div dword ptr [rbx + 8]
036d4e91 mov rax, qword ptr [rbx]
036d4e94 movsxd rcx, edx
036d4e97 mov edx, dword ptr [rax + rcx*4]
036d4e9a test edx, edx
036d4e9c js 0x36d4ec7
036d4e9e mov r8d, dword ptr [rdi]
036d4ea1 mov r9, qword ptr [rbx + 0x20]
036d4ea5 nop word ptr [rax + rax]
036d4eb0 mov ecx, edx
036d4eb2 cmp dword ptr [r9 + rcx*4], r8d
036d4eb6 je 0x36d4f63
036d4ebc mov rax, qword ptr [rbx + 0x10]
036d4ec0 mov edx, dword ptr [rax + rcx*4]
036d4ec3 test edx, edx
036d4ec5 jns 0x36d4eb0
036d4ec7 movsxd rcx, dword ptr [rbx + 0x2c]
036d4ecb mov r8, qword ptr [rbx + 0x20]
036d4ecf mov rax, rcx
036d4ed2 lea rcx, [r8 + rcx*4]
036d4ed6 movsxd rdx, dword ptr [rbx + 0x2c]
036d4eda shl rax, 4
036d4ede add rax, qword ptr [rbx + 0x30]
036d4ee2 lea r8, [r8 + rdx*4]
036d4ee6 cmp rcx, r8
036d4ee9 je 0x36d4fe6
036d4eef mov rcx, qword ptr [rax]
036d4ef2 xor r9b, r9b
036d4ef5 xor r10b, r10b
036d4ef8 xorps xmm3, xmm3
036d4efb xorps xmm4, xmm4
036d4efe test rcx, rcx
036d4f01 je 0x36d4fbf
036d4f07 movsxd rdx, dword ptr [rax + 0xc]
036d4f0b imul r11, rdx, 0x88
036d4f12 add r11, rcx
036d4f15 cmp rcx, r11
036d4f18 je 0x36d4fbf
036d4f1e movss xmm2, dword ptr [rsp + 0x20]
036d4f24 lea r8, [rcx + 0xc]
036d4f28 movss xmm0, dword ptr [rsp + 0x20]
036d4f2e nop
036d4f30 cmp byte ptr [r8 + 0x44], 8
036d4f35 jne 0x36d4f9e
036d4f37 movzx edx, byte ptr [r8 - 4]
036d4f3c test edx, edx
036d4f3e je 0x36d4f99
036d4f40 sub edx, 1
036d4f43 je 0x36d4f92
036d4f45 sub edx, 1
036d4f48 je 0x36d4f7c
036d4f4a cmp edx, 1
036d4f4d jne 0x36d4f9e
036d4f4f test r10b, r10b
036d4f52 je 0x36d4f72
036d4f54 movss xmm1, dword ptr [r8]
036d4f59 comiss xmm1, xmm0
036d4f5c jbe 0x36d4f9e
036d4f5e movaps xmm0, xmm1
036d4f61 jmp 0x36d4f9e
036d4f63 mov rax, rcx
036d4f66 mov r8, r9
036d4f69 lea rcx, [r9 + rcx*4]
036d4f6d jmp 0x36d4ed6
036d4f72 movss xmm0, dword ptr [r8]
036d4f77 mov r10b, 1
036d4f7a jmp 0x36d4f9e
036d4f7c test r9b, r9b
036d4f7f je 0x36d4f88
036d4f81 addss xmm2, dword ptr [r8]
036d4f86 jmp 0x36d4f9e
036d4f88 movss xmm2, dword ptr [r8]
036d4f8d mov r9b, 1
036d4f90 jmp 0x36d4f9e
036d4f92 addss xmm4, dword ptr [r8]
036d4f97 jmp 0x36d4f9e
036d4f99 addss xmm3, dword ptr [r8]
036d4f9e add rcx, 0x88
036d4fa5 add r8, 0x88
036d4fac cmp rcx, r11
036d4faf jne 0x36d4f30
036d4fb5 test r10b, r10b
036d4fb8 jne 0x36d4fe9
036d4fba test r9b, r9b
036d4fbd jne 0x36d4fc7
036d4fbf movss xmm2, dword ptr [rip + 0x2248e69]
036d4fc7 movaps xmm0, xmm3
036d4fca addss xmm0, xmm6
036d4fce mulss xmm0, xmm2
036d4fd2 addss xmm0, xmm4
036d4fd6 mov rbx, qword ptr [rsp + 0x58]
036d4fdb movaps xmm6, xmmword ptr [rsp + 0x30]
036d4fe0 add rsp, 0x40
036d4fe4 pop rdi
036d4fe5 ret
036d4fe6 movaps xmm0, xmm6
036d4fe9 mov rbx, qword ptr [rsp + 0x58]
036d4fee movaps xmm6, xmmword ptr [rsp + 0x30]
036d4ff3 add rsp, 0x40
036d4ff7 pop rdi
036d4ff8 ret

; RVA 0x37daa00
037daa00 mov qword ptr [rsp + 0x10], rbx
037daa05 push rbp
037daa06 push rsi
037daa07 push rdi
037daa08 push r12
037daa0a push r13
037daa0c push r14
037daa0e push r15
037daa10 lea rbp, [rsp - 0x250]
037daa18 sub rsp, 0x350
037daa1f mov rax, qword ptr [rip + 0x26ea33a]
037daa26 xor rax, rsp
037daa29 mov qword ptr [rbp + 0x240], rax
037daa30 mov qword ptr [rbp - 0x78], r9
037daa34 mov r13, r8
037daa37 mov qword ptr [rsp + 0x48], rdx
037daa3c mov qword ptr [rbp - 0x68], rcx
037daa40 mov qword ptr [rsp + 0x70], rcx
037daa45 mov rsi, qword ptr [rbp + 0x2b8]
037daa4c mov qword ptr [rsp + 0x60], rsi
037daa51 mov rax, qword ptr [rbp + 0x2c0]
037daa58 mov qword ptr [rbp - 0x70], rax
037daa5c mov rbx, qword ptr [rbp + 0x2c8]
037daa63 mov r12, qword ptr [rbp + 0x2d8]
037daa6a mov qword ptr [rsp + 0x58], r12
037daa6f mov rcx, qword ptr [rbp + 0x2e0]
037daa76 mov qword ptr [rsp + 0x70], rcx
037daa7b mov rdi, qword ptr [rbp + 0x2e8]
037daa82 xor r14d, r14d
037daa85 mov rdx, rax
037daa88 lea rcx, [rbp - 0x20]
037daa8c call 0x5eff20
037daa91 nop
037daa92 mov qword ptr [rbp + 0x1a0], r14
037daa99 mov qword ptr [rbp + 0x1a8], r14
037daaa0 mov eax, dword ptr [rbx]
037daaa2 mov dword ptr [rbp + 0x190], eax
037daaa8 mov eax, dword ptr [rbx + 4]
037daaab mov dword ptr [rbp + 0x194], eax
037daab1 movzx eax, byte ptr [rbx + 8]
037daab5 mov byte ptr [rbp + 0x198], al
037daabb movzx eax, byte ptr [rbx + 9]
037daabf mov byte ptr [rbp + 0x199], al
037daac5 lea rdx, [rbx + 0x10]
037daac9 lea rcx, [rbp + 0x1a0]
037daad0 call 0xf10be0
037daad5 nop
037daad6 xorps xmm0, xmm0
037daad9 movups xmmword ptr [rbp + 0x1b0], xmm0
037daae0 movups xmmword ptr [rbp + 0x1c0], xmm0
037daae7 movups xmmword ptr [rbp + 0x1d0], xmm0
037daaee movups xmmword ptr [rbp + 0x1e0], xmm0
037daaf5 lea rax, [rbp + 0x1b0]
037daafc mov qword ptr [rsp + 0x50], rax
037dab01 mov qword ptr [rbp + 0x1b0], r14
037dab08 mov qword ptr [rbp + 0x1b8], r14
037dab0f mov qword ptr [rbp + 0x1c0], r14
037dab16 mov qword ptr [rbp + 0x1c8], r14
037dab1d mov qword ptr [rbp + 0x1d0], r14
037dab24 mov qword ptr [rbp + 0x1d8], r14
037dab2b mov qword ptr [rbp + 0x1e0], r14
037dab32 mov qword ptr [rbp + 0x1e8], r14
037dab39 mov dword ptr [rbp + 0x1f0], r14d
037dab40 mov rax, qword ptr [rdi]
037dab43 lea rdx, [rip + 0x27130ee]
037dab4a mov rcx, rdi
037dab4d call qword ptr [rax + 0x28]
037dab50 mov qword ptr [rsp + 0x50], rax
037dab55 test rax, rax
037dab58 je 0x37dad76
037dab5e movabs rbx, 0xffc0000000000000
037dab68 mov r8, rbx
037dab6b mov dl, 1
037dab6d mov rcx, qword ptr [rip + 0x28624cc]
037dab74 call 0x2a6fa60
037dab79 mov r15, rax
037dab7c test rax, rax
037dab7f je 0x37dab8f
037dab81 mov eax, dword ptr [rbp + 0x2d0]
037dab87 mov dword ptr [r15 + 0x10], eax
037dab8b mov qword ptr [r15 + 0x50], r12
037dab8f mov rcx, qword ptr [r13]
037dab93 mov rax, rcx
037dab96 shr rax, 0x36
037dab9a cmp eax, 0x40
037dab9d ja 0x37dac0d
037dab9f cmp rcx, rbx
037daba2 je 0x37dac0d
037daba4 lea r12, [r13 + 8]
037daba8 cmp qword ptr [r12], 0
037dabad je 0x37dac11
037dabaf mov rdx, rcx
037dabb2 mov rcx, qword ptr [r12]
037dabb6 call 0xaf3190
037dabbb mov rsi, rax
037dabbe mov rdx, qword ptr [r13]
037dabc2 mov rcx, qword ptr [r12]
037dabc6 call 0xaf2fe0
037dabcb mov rdi, rax
037dabce mov rdx, qword ptr [r13]
037dabd2 mov rcx, qword ptr [r12]
037dabd6 call 0xb06c20
037dabdb mov qword ptr [rsp + 0x30], r14
037dabe0 mov qword ptr [rsp + 0x28], r14
037dabe5 mov rcx, qword ptr [rsp + 0x58]
037dabea mov qword ptr [rsp + 0x20], rcx
037dabef mov r9, qword ptr [rsp + 0x60]
037dabf4 mov r8, rsi
037dabf7 mov rdx, rdi
037dabfa mov rcx, rax
037dabfd call 0xfd7b50
037dac02 mov byte ptr [rsp + 0x40], al
037dac06 mov rsi, qword ptr [rsp + 0x60]
037dac0b jmp 0x37dac16
037dac0d lea r12, [r13 + 8]
037dac11 mov byte ptr [rsp + 0x40], 0
037dac16 mov rax, qword ptr [rip + 0x28167d3]
037dac1d mov r8, qword ptr [rax + 0x2b0]
037dac24 mov byte ptr [rbp + 0x238], 0
037dac2b mov rdi, qword ptr [rsp + 0x48]
037dac30 cmp dword ptr [rsi + 0x30], -1
037dac34 je 0x37dac51
037dac36 cmp byte ptr [rsi + 8], 0x17
037dac3a je 0x37dac51
037dac3c mov rax, qword ptr [rsi + 0x38]
037dac40 test byte ptr [rax + 0x10], 0x40
037dac44 je 0x37dac51
037dac46 cmp byte ptr [rdi + 0x58], 0
037dac4a je 0x37dac51
037dac4c mov rdx, rsi
037dac4f jmp 0x37dac9a
037dac51 mov rdx, qword ptr [r13]
037dac55 mov rax, rdx
037dac58 shr rax, 0x36
037dac5c cmp eax, 0x40
037dac5f ja 0x37dacce
037dac61 cmp rdx, rbx
037dac64 je 0x37dacce
037dac66 cmp qword ptr [r12], 0
037dac6b je 0x37dacce
037dac6d cmp byte ptr [rdi + 0x59], 0
037dac71 je 0x37dacce
037dac73 mov rcx, r8
037dac76 call 0xb1eb50
037dac7b test rax, rax
037dac7e je 0x37dacb2
037dac80 lea rdx, [rax + 0x18]
037dac84 cmp dword ptr [rax + 0x48], -1
037dac88 je 0x37dac94
037dac8a cmp byte ptr [rax + 0x20], 0x17
037dac8e je 0x37dac94
037dac90 mov al, 1
037dac92 jmp 0x37dac96
037dac94 xor al, al
037dac96 test al, al
037dac98 je 0x37dacb2
037dac9a lea rcx, [rbp - 0x60]
037dac9e call 0x7a1330
037daca3 mov rdx, rax
037daca6 lea rcx, [rbp + 0x200]
037dacad call 0xefcd40
037dacb2 cmp byte ptr [rbp + 0x238], 0
037dacb9 je 0x37dacce
037dacbb lea rcx, [r15 + 0xa0]
037dacc2 lea rdx, [rbp + 0x200]
037dacc9 call 0x7a1400
037dacce mov eax, dword ptr [rdi + 0x4c]
037dacd1 mov dword ptr [r15 + 0x5a4], eax
037dacd8 mov rax, qword ptr [r15]
037dacdb mov rdx, qword ptr [rbp - 0x78]
037dacdf mov rcx, r15
037dace2 call qword ptr [rax + 0x78]
037dace5 mov rax, qword ptr [r13]
037dace9 mov qword ptr [r15 + 0x80], rax
037dacf0 movss xmm0, dword ptr [rbp + 0x2b0]
037dacf8 movss dword ptr [r15 + 0x88], xmm0
037dad01 lea rdx, [rdi + 0x48]
037dad05 mov eax, dword ptr [rip + 0x2711e81]
037dad0b cmp dword ptr [rdx], eax
037dad0d jne 0x37dad1e
037dad0f mov rax, qword ptr [rbp - 0x70]
037dad13 movzx ecx, byte ptr [rax + 5]
037dad17 call 0xeedc90
037dad1c jmp 0x37dad28
037dad1e mov rcx, qword ptr [rsp + 0x50]
037dad23 call 0x102e530
037dad28 mov byte ptr [r15 + 0x98], al
037dad2f movzx eax, byte ptr [rsp + 0x40]
037dad34 mov byte ptr [r15 + 0x38], al
037dad38 lea rax, [rsi + 0x40]
037dad3c lea rdx, [rip + 0x27f7a8d]
037dad43 cmp byte ptr [rax + 0x10], 0
037dad47 cmovne rdx, rax
037dad4b movups xmm0, xmmword ptr [rdx]
037dad4e movups xmmword ptr [r15 + 0x40], xmm0
037dad53 mov rdx, r15
037dad56 mov rcx, qword ptr [rsp + 0x70]
037dad5b call 0x2cd32a0

; RVA 0x2a6fbfd
02a6fbfd cmp dl, 1
02a6fc00 jne 0x2a6fcbe
02a6fc06 movabs rax, 0xffc0000000000000
02a6fc10 mov qword ptr [rbp - 0x10], rbx
02a6fc14 cmp rbx, rax
02a6fc17 je 0x2a6fc9c
02a6fc1d cmp ebx, dword ptr [rcx + 0x14]
02a6fc20 jl 0x2a6fc37
02a6fc22 mov rcx, rdi
02a6fc25 call 0x194cc70
02a6fc2a test al, al
02a6fc2c je 0x2a70208
02a6fc32 cmp ebx, dword ptr [rdi + 0x14]
02a6fc35 jge 0x2a6fc22
02a6fc37 movsxd r8, ebx
02a6fc3a mov rdx, rbx
02a6fc3d shl r8, 4
02a6fc41 add r8, qword ptr [rdi + 8]
02a6fc45 shr rdx, 0x20
02a6fc49 and edx, 0x3fffff
02a6fc4f mov ecx, ebx
02a6fc51 mov qword ptr [r8], rsi
02a6fc54 mov eax, dword ptr [rdi + 0x2c]
02a6fc57 cmp rcx, rax
02a6fc5a jb 0x2a6fc62
02a6fc5c lea eax, [rbx + 1]
02a6fc5f mov dword ptr [rdi + 0x2c], eax
02a6fc62 mov rax, qword ptr [rdi + 0x20]
02a6fc66 lea rcx, [rax + rcx*4]
02a6fc6a test edx, edx
02a6fc6c je 0x2a6fc77
02a6fc6e cmp dword ptr [rcx], esi
02a6fc70 jne 0x2a6fc7e
02a6fc72 inc dword ptr [rdi + 0x30]
02a6fc75 jmp 0x2a6fc7e
02a6fc77 cmp dword ptr [rcx], esi
02a6fc79 je 0x2a6fc7e
02a6fc7b dec dword ptr [rdi + 0x30]
02a6fc7e mov dword ptr [rcx], edx
02a6fc80 mov rdx, r8
02a6fc83 mov rcx, rdi
02a6fc86 call 0x2a70400
02a6fc8b lea rdx, [rbp - 0x10]
02a6fc8f mov rcx, rdi
02a6fc92 call 0x2a706a0
02a6fc97 jmp 0x2a70205
02a6fc9c mov rax, qword ptr [rcx]
02a6fc9f lea rdx, [rbp - 8]
02a6fca3 call qword ptr [rax + 8]
02a6fca6 lea rdx, [rbp - 0x10]
02a6fcaa mov rcx, qword ptr [rax]
02a6fcad mov qword ptr [rbp - 0x10], rcx
02a6fcb1 mov rcx, rdi
02a6fcb4 call 0x2a706a0
02a6fcb9 jmp 0x2a70205

; RVA 0x2a706a0
02a706a0 mov qword ptr [rsp + 8], rbx
02a706a5 push rbp
02a706a6 push rsi
02a706a7 push rdi
02a706a8 sub rsp, 0x20
02a706ac mov rdi, rdx
02a706af mov rsi, rcx
02a706b2 movabs rax, 0x3fffff00000000
02a706bc test qword ptr [rdx], rax
02a706bf je 0x2a7079b
02a706c5 call 0x40ea530
02a706ca xor ebp, ebp
02a706cc mov qword ptr [rsp + 0x48], rbp
02a706d1 lea rcx, [rax + 0xe8]
02a706d8 lea r9, [rsp + 0x48]
02a706dd mov edx, 0x5e8
02a706e2 lea r8d, [rbp + 0x10]
02a706e6 call 0x4188ad0
02a706eb mov rbx, rax
02a706ee test rax, rax
02a706f1 jne 0x2a70700
02a706f3 lea rcx, [rip + 0x2ea106e]
02a706fa call qword ptr [rip + 0x27daeb8]
02a70700 mov qword ptr [rsp + 0x50], rbx
02a70705 test rbx, rbx
02a70708 je 0x2a7077a
02a7070a mov rcx, rbx
02a7070d call 0x302a740
02a70712 nop
02a70713 lea rax, [rip + 0x2d74afe]
02a7071a mov qword ptr [rbx], rax
02a7071d mov byte ptr [rbx + 0x5a0], 0
02a70724 mov qword ptr [rbx + 0x5a4], 0x40000000
02a7072f mov dword ptr [rbx + 0x5ac], 0x4019999a
02a70739 mov word ptr [rbx + 0x5b0], 0x100
02a70742 mov qword ptr [rbx + 0x5b8], 0x800008

; RVA 0x2fa8f50
02fa8f50 mov r10, qword ptr [rdi + 0x5d0]
02fa8f57 add r10, rsi
02fa8f5a mov r8d, dword ptr [r10 + 4]
02fa8f5e cmp r8d, -1
02fa8f62 je 0x2fa9002
02fa8f68 mov ecx, dword ptr [r14 + 0x6c]
02fa8f6c test ecx, ecx
02fa8f6e je 0x2fa9002
02fa8f74 mov eax, r8d
02fa8f77 xor edx, edx
02fa8f79 div rcx
02fa8f7c mov ecx, edx
02fa8f7e mov rax, qword ptr [r14 + 0x70]
02fa8f82 mov rdx, qword ptr [rax + rcx*8]
02fa8f86 test rdx, rdx
02fa8f89 je 0x2fa9002
02fa8f8b nop dword ptr [rax + rax]
02fa8f90 cmp r8d, dword ptr [rdx + 8]
02fa8f94 je 0x2fa8fa0
02fa8f96 mov rdx, qword ptr [rdx]
02fa8f99 test rdx, rdx
02fa8f9c jne 0x2fa8f90
02fa8f9e jmp 0x2fa9002
02fa8fa0 mov rcx, qword ptr [rdx + 0x10]
02fa8fa4 test rcx, rcx
02fa8fa7 je 0x2fa9002
02fa8fa9 movsx eax, word ptr [r10]
02fa8fad test ax, ax
02fa8fb0 js 0x2fa9002
02fa8fb2 movsx edx, word ptr [r10 + 2]
02fa8fb7 test dx, dx
02fa8fba js 0x2fa9002
02fa8fbc cmp eax, dword ptr [rcx + 0x18]
02fa8fbf jge 0x2fa9002
02fa8fc1 cmp edx, dword ptr [rcx + 0x1c]
02fa8fc4 jge 0x2fa9002
02fa8fc6 movzx edx, byte ptr [rdi + 0x98]
02fa8fcd test dl, dl
02fa8fcf jne 0x2fa8fef
02fa8fd1 movzx eax, byte ptr [rdi + 0x5e0]
02fa8fd8 cmp al, 2
02fa8fda je 0x2fa8fef
02fa8fdc mov r9b, 1
02fa8fdf mov r8, r10
02fa8fe2 movzx edx, al
02fa8fe5 mov rcx, rdi
02fa8fe8 call 0x302add0
02fa8fed jmp 0x2fa9002
02fa8fef mov byte ptr [rsp + 0x20], 1
02fa8ff4 mov r9b, 1
02fa8ff7 mov r8, r10
02fa8ffa mov rcx, rdi
02fa8ffd call 0x302aba0
02fa9002 inc ebx
02fa9004 add rsi, 8
02fa9008 cmp ebx, dword ptr [rdi + 0x5cc]
02fa900e jl 0x2fa8f50
02fa9014 mov rax, qword ptr [rdi]
02fa9017 mov rcx, rdi
02fa901a call qword ptr [rax + 0x88]

; RVA 0x302aba0
0302aba0 push rbx
0302aba2 push rbp
0302aba3 push rsi
0302aba4 push rdi
0302aba5 push r15
0302aba7 sub rsp, 0x70
0302abab mov rbx, qword ptr [rcx + 8]
0302abaf mov r15, rcx
0302abb2 movsx rbp, dl
0302abb6 test dl, dl
0302abb8 movzx edi, r9b
0302abbc mov rsi, r8
0302abbf mov rdx, r8
0302abc2 mov rcx, qword ptr [rbx + 0x80]
0302abc9 jg 0x302ac36
0302abcb call 0xe37c10
0302abd0 movzx edi, byte ptr [rsp + 0xc0]
0302abd8 test rax, rax
0302abdb je 0x302abf7
0302abdd mov rdx, qword ptr [rbx + 0xa8]
0302abe4 mov r9, rsi
0302abe7 xor r8d, r8d
0302abea mov byte ptr [rsp + 0x38], dil
0302abef mov rcx, r15
0302abf2 call 0x302b190
0302abf7 mov rbx, qword ptr [r15 + 8]
0302abfb mov rdx, rsi
0302abfe mov rcx, qword ptr [rbx + 0x80]
0302ac05 call 0xe37c10
0302ac0a test rax, rax
0302ac0d je 0x302ac29
0302ac0f mov rdx, qword ptr [rbx + 0xa8]
0302ac16 mov r9, rsi
0302ac19 mov r8b, 1
0302ac1c mov byte ptr [rsp + 0x38], dil
0302ac21 mov rcx, r15
0302ac24 call 0x302b190
0302ac29 mov al, 1
0302ac2b add rsp, 0x70
0302ac2f pop r15
0302ac31 pop rdi
0302ac32 pop rsi
0302ac33 pop rbp
0302ac34 pop rbx
0302ac35 ret
0302ac36 mov qword ptr [rsp + 0xb0], r13
0302ac3e mov qword ptr [rsp + 0xb8], r14
0302ac46 xor r14b, r14b
0302ac49 call 0xe37c10
0302ac4e mov r13, rax
0302ac51 test rax, rax
0302ac54 je 0x302adb1
0302ac5a mov r10, qword ptr [rbx + 0xa8]
0302ac61 xor ebx, ebx
0302ac63 mov qword ptr [rsp + 0xa0], r12
0302ac6b mov qword ptr [rsp + 0x50], r10
0302ac70 cmp bpl, 0x4b
0302ac74 jge 0x302ac99
0302ac76 xor edx, edx
0302ac78 cmp bpl, 0x26
0302ac7c setg dl
0302ac7f test edx, edx
0302ac81 je 0x302ac92
0302ac83 cmp edx, 1
0302ac86 jne 0x302ac99
0302ac88 lea rbx, [rbp - 0x26]
0302ac8c shl rbx, 0x20
0302ac90 jmp 0x302ac99
0302ac92 mov rbx, rbp
0302ac95 shl rbx, 0x18
0302ac99 mov qword ptr [rsp + 0x58], rbx
0302ac9e test dil, dil
0302aca1 je 0x302acc0
0302aca3 mov r9b, 1
0302aca6 lea r8, [rsp + 0x58]
0302acab mov rdx, r13
0302acae lea rcx, [rsp + 0x60]
0302acb3 call 0xfc6490
0302acb8 mov r10, qword ptr [rsp + 0x50]
0302acbd mov rbx, qword ptr [rax]
0302acc0 movzx r12d, byte ptr [rsp + 0xc0]
0302acc9 xor edi, edi
0302accb movabs r9, 0xff00000000
0302acd5 mov r11d, 0xff000000
0302acdb nop dword ptr [rax + rax]
0302ace0 mov rax, qword ptr [r13]
0302ace4 movzx edx, dil
0302ace8 test dil, dil
0302aceb je 0x302ad1f
0302aced cmp edx, 1
0302acf0 je 0x302ad03
0302acf2 xor al, al
0302acf4 test dil, dil
0302acf7 je 0x302ad28
0302acf9 cmp edx, 1
0302acfc je 0x302ad0e
0302acfe jmp 0x302ad99
0302ad03 and rax, r9
0302ad06 je 0x302ad0e
0302ad08 shr rax, 0x20
0302ad0c add al, 0x26
0302ad0e mov rcx, rbx
0302ad11 and rcx, r9
0302ad14 je 0x302ad39
0302ad16 shr rcx, 0x20
0302ad1a add cl, 0x26
0302ad1d jmp 0x302ad34
0302ad1f and rax, r11
0302ad22 je 0x302ad28
0302ad24 shr rax, 0x18
0302ad28 mov rcx, rbx
0302ad2b and rcx, r11
0302ad2e je 0x302ad39
0302ad30 shr rcx, 0x18
0302ad34 cmp cl, 0xff
0302ad37 je 0x302ad99
0302ad39 cmp al, cl
0302ad3b je 0x302ad99
0302ad3d test cl, cl
0302ad3f je 0x302ad62
0302ad41 mov byte ptr [rsp + 0x40], r12b
0302ad46 mov r9, rsi
0302ad49 mov byte ptr [rsp + 0x30], cl
0302ad4d movzx r8d, dil
0302ad51 mov rcx, r15
0302ad54 mov byte ptr [rsp + 0x20], al
0302ad58 mov rdx, r10
0302ad5b call 0x302afc0
0302ad60 jmp 0x302ad86
0302ad62 xor eax, eax
0302ad64 cmp bpl, 0x27
0302ad68 setge al
0302ad6b cmp edi, eax
0302ad6d jne 0x302ad99
0302ad6f mov r9, rsi
0302ad72 mov byte ptr [rsp + 0x38], r12b
0302ad77 movzx r8d, dil
0302ad7b mov rdx, r10
0302ad7e mov rcx, r15
0302ad81 call 0x302b190
0302ad86 mov r11d, 0xff000000
0302ad8c movabs r9, 0xff00000000
0302ad96 or r14b, al

; RVA 0x302a740
0302a740 lea rax, [rip + 0x27bb0e9]
0302a747 mov qword ptr [rcx], rax
0302a74a xor r10d, r10d
0302a74d mov qword ptr [rcx + 8], r10
0302a751 mov dword ptr [rcx + 0x10], r10d
0302a755 movups xmm0, xmmword ptr [rip + 0x2fa8074]
0302a75c movups xmmword ptr [rcx + 0x18], xmm0
0302a760 mov qword ptr [rcx + 0x28], 0xffffffffffffffff
0302a768 mov dword ptr [rcx + 0x30], 0xffffffff
0302a76f mov byte ptr [rcx + 0x34], 1
0302a773 mov byte ptr [rcx + 0x38], r10b
0302a777 movups xmm0, xmmword ptr [rip + 0x2fa8052]
0302a77e movups xmmword ptr [rcx + 0x40], xmm0
0302a782 mov qword ptr [rcx + 0x50], r10
0302a786 movabs r11, 0xffc0000000000000
0302a790 mov qword ptr [rcx + 0x58], r11
0302a794 lea rax, [rcx + 0x60]
0302a798 mov qword ptr [rsp + 8], rax
0302a79d mov qword ptr [rax], r10
0302a7a0 mov qword ptr [rax + 8], r10
0302a7a4 mov dword ptr [rax + 0xc], r10d
0302a7a8 mov qword ptr [rcx + 0x70], r11
0302a7ac mov byte ptr [rcx + 0x78], r10b
0302a7b0 lea rax, [rip + 0x27be989]
0302a7b7 mov qword ptr [rcx], rax
0302a7ba mov qword ptr [rcx + 0x80], r11
0302a7c1 mov qword ptr [rcx + 0x88], r10
0302a7c8 mov qword ptr [rcx + 0x90], r10
0302a7cf mov byte ptr [rcx + 0x98], 0xff
0302a7d6 mov dword ptr [rcx + 0xa0], 0xffffffff
0302a7e0 mov byte ptr [rcx + 0xa8], 0x17
0302a7e7 mov qword ptr [rcx + 0xb0], r10
0302a7ee mov qword ptr [rcx + 0xb8], r10
0302a7f5 mov qword ptr [rcx + 0xc0], r10
0302a7fc mov qword ptr [rcx + 0xc8], r10
0302a803 mov dword ptr [rcx + 0xd0], 0xffffffff
0302a80d mov eax, 0xffff
0302a812 mov word ptr [rcx + 0xd8], ax

; RVA 0x302afc0
0302afc0 mov qword ptr [rsp + 8], rbx
0302afc5 mov qword ptr [rsp + 0x10], rbp
0302afca mov qword ptr [rsp + 0x18], rsi
0302afcf mov qword ptr [rsp + 0x20], rdi
0302afd4 push r13
0302afd6 push r14
0302afd8 push r15
0302afda sub rsp, 0x30
0302afde mov rdi, r9
0302afe1 movzx ebp, r8b
0302afe5 mov r13, rdx
0302afe8 mov r15, rcx
0302afeb movsx rax, byte ptr [rsp + 0x80]
0302aff4 cmp al, byte ptr [rsp + 0x70]
0302aff8 je 0x302b16d
0302affe lea r14, [rcx + rax*8]
0302b002 mov rsi, qword ptr [r14 + 0x338]
0302b009 xor ebx, ebx
0302b00b test rsi, rsi
0302b00e jne 0x302b0a6
0302b014 call 0x40ea530
0302b019 mov qword ptr [rsp + 0x20], rbx
0302b01e lea rcx, [rax + 0xe8]
0302b025 lea r9, [rsp + 0x20]
0302b02a mov edx, 0x10
0302b02f mov r8d, edx
0302b032 call 0x4188ad0
0302b037 mov rsi, rax
0302b03a test rax, rax
0302b03d jne 0x302b04c
0302b03f lea rcx, [rip + 0x28e6722]
0302b046 call qword ptr [rip + 0x222056c]
0302b04c mov qword ptr [rsp + 0x20], rsi
0302b051 test rsi, rsi
0302b054 je 0x302b09c
0302b056 mov ecx, 0x20
0302b05b call 0x40fa150
0302b060 mov qword ptr [rsp + 0x20], rax
0302b065 test rax, rax
0302b068 je 0x302b08c
0302b06a mov edx, 4
0302b06f lea rcx, [rax + 4]
0302b073 mov dword ptr [rcx - 4], 0x7fff7fff
0302b07a mov dword ptr [rcx], 0xffffffff
0302b080 lea rcx, [rcx + 8]
0302b084 sub rdx, 1
0302b088 jne 0x302b073
0302b08a jmp 0x302b08f
0302b08c mov rax, rbx
0302b08f mov qword ptr [rsi], rax
0302b092 mov qword ptr [rsi + 8], 4
0302b09a jmp 0x302b09f
0302b09c mov rsi, rbx
0302b09f mov qword ptr [r14 + 0x338], rsi
0302b0a6 cmp byte ptr [rsp + 0x90], 0
0302b0ae je 0x302b0f2
0302b0b0 mov ecx, ebx
0302b0b2 mov r8d, dword ptr [rsi + 0xc]
0302b0b6 test r8d, r8d
0302b0b9 je 0x302b0f2
0302b0bb mov r9, qword ptr [rsi]
0302b0be movzx r10d, word ptr [rdi]
0302b0c2 mov eax, ecx
0302b0c4 lea rdx, [r9 + rax*8]
0302b0c8 cmp word ptr [rdx], r10w
0302b0cc jne 0x302b0e0
0302b0ce movzx eax, word ptr [rdi + 2]
0302b0d2 cmp word ptr [rdx + 2], ax
0302b0d6 jne 0x302b0e0
0302b0d8 mov eax, dword ptr [rdi + 4]
0302b0db cmp dword ptr [rdx + 4], eax
0302b0de je 0x302b0e9
0302b0e0 inc ecx
0302b0e2 cmp ecx, r8d
0302b0e5 jae 0x302b0f2
0302b0e7 jmp 0x302b0c2
0302b0e9 cmp ecx, -1
0302b0ec jne 0x302b16d
0302b0f2 mov rdx, rdi
0302b0f5 mov rcx, qword ptr [r14 + 0x338]
0302b0fc call 0x1b9efe0
0302b101 mov rax, qword ptr [r15]
0302b104 mov rcx, r15
0302b107 call qword ptr [rax + 0x80]
0302b10d test al, al
0302b10f je 0x302b169
0302b111 mov rax, qword ptr [r13 + 0x270]
0302b118 mov r8, qword ptr [rax + rbp*8]
0302b11c test r8, r8
0302b11f je 0x302b15e
0302b121 mov edx, dword ptr [r8 + 0xc]
0302b125 test edx, edx
0302b127 je 0x302b154
0302b129 mov r9, qword ptr [r8]
0302b12c movzx r10d, word ptr [rdi]
0302b130 mov eax, ebx
0302b132 lea rcx, [r9 + rax*8]
0302b136 cmp word ptr [rcx], r10w
0302b13a jne 0x302b14e
0302b13c movzx eax, word ptr [rdi + 2]
0302b140 cmp word ptr [rcx + 2], ax
0302b144 jne 0x302b14e
0302b146 mov eax, dword ptr [rdi + 4]
0302b149 cmp dword ptr [rcx + 4], eax
0302b14c je 0x302b159
0302b14e inc ebx
0302b150 cmp ebx, edx
0302b152 jb 0x302b130
0302b154 mov ebx, 0xffffffff
0302b159 cmp ebx, -1
0302b15c jne 0x302b169
0302b15e mov rdx, rdi
0302b161 mov rcx, r8
0302b164 call 0x1b9efe0
0302b169 mov al, 1
0302b16b jmp 0x302b16f
0302b16d xor al, al
0302b16f mov rbx, qword ptr [rsp + 0x50]
0302b174 mov rbp, qword ptr [rsp + 0x58]
0302b179 mov rsi, qword ptr [rsp + 0x60]
0302b17e mov rdi, qword ptr [rsp + 0x68]
0302b183 add rsp, 0x30
0302b187 pop r15
0302b189 pop r14
0302b18b pop r13
0302b18d ret

; RVA 0x302b360
0302b360 push rbp
0302b362 push rbx
0302b363 push rsi
0302b364 push rdi
0302b365 push r12
0302b367 push r13
0302b369 push r14
0302b36b push r15
0302b36d lea rbp, [rsp - 0x1f]
0302b372 sub rsp, 0x98
0302b379 mov rdi, rcx
0302b37c mov r14d, 1
0302b382 xor r15d, r15d
0302b385 cmp dword ptr [rcx + 0xd0], -1
0302b38c je 0x302b600
0302b392 cmp byte ptr [rcx + 0xa8], 0x17
0302b399 je 0x302b600
0302b39f mov r15d, r14d
0302b3a2 mov esi, 0xffff
0302b3a7 nop word ptr [rax + rax]
0302b3b0 movsxd rax, r15d
0302b3b3 mov rcx, qword ptr [rdi + rax*8 + 0x338]
0302b3bb test rcx, rcx
0302b3be je 0x302b5de
0302b3c4 cmp dword ptr [rcx + 0xc], 0
0302b3c8 jbe 0x302b5de
0302b3ce test r15b, r15b
0302b3d1 je 0x302b5de
0302b3d7 movsx rdx, r15b
0302b3db add rdx, 0x1c
0302b3df lea rdx, [rdi + rdx*8]
0302b3e3 cmp dword ptr [rdi + 0xd0], -1
0302b3ea je 0x302b3f9
0302b3ec cmp byte ptr [rdi + 0xa8], 0x17
0302b3f3 je 0x302b3f9
0302b3f5 mov al, 1
0302b3f7 jmp 0x302b3fb
0302b3f9 xor eax, eax
0302b3fb movss xmm0, dword ptr [rdi + 0x88]
0302b403 mov byte ptr [rsp + 0x28], al
0302b407 movss dword ptr [rsp + 0x20], xmm0
0302b40d mov r9, qword ptr [rdi + 0x80]
0302b414 movzx r8d, r15b
0302b418 mov rcx, rdi
0302b41b call 0x304ff30
0302b420 mov r12, rax
0302b423 test rax, rax
0302b426 je 0x302b5de
0302b42c mov rcx, qword ptr [rdi + 8]
0302b430 mov r13, qword ptr [rcx + 0xa8]
0302b437 cmp word ptr [rdi + 0xd8], si
0302b43e jne 0x302b59e
0302b444 mov rcx, qword ptr [rip + 0x3010f3d]
0302b44b mov rdx, qword ptr [rdi + 0x80]
0302b452 mov rcx, qword ptr [rcx]
0302b455 call 0x2819960
0302b45a test rax, rax
0302b45d je 0x302b59e
0302b463 mov rbx, qword ptr [rax + 0x10]
0302b467 mov qword ptr [rbp + 0x77], rbx
0302b46b call 0x40ea530
0302b470 mov qword ptr [rbp + 0x67], 0
0302b478 lea rcx, [rax + 0xe8]
0302b47f lea r9, [rbp + 0x67]
0302b483 mov edx, 0x38
0302b488 lea r8d, [rdx - 0x28]
0302b48c call 0x4188ad0
0302b491 mov rsi, rax
0302b494 test rax, rax
0302b497 jne 0x302b4a6
0302b499 lea rcx, [rip + 0x28e62c8]
0302b4a0 call qword ptr [rip + 0x2220112]
0302b4a6 mov qword ptr [rbp + 0x6f], rsi
0302b4aa test rsi, rsi
0302b4ad je 0x302b4f9
0302b4af xor ecx, ecx
0302b4b1 mov qword ptr [rsi + 0x10], rcx
0302b4b5 mov qword ptr [rsi + 0x18], rcx
0302b4b9 mov qword ptr [rsi + 0x20], rcx
0302b4bd mov qword ptr [rsi + 0x28], rcx
0302b4c1 mov qword ptr [rbp + 0x6f], rsi
0302b4c5 mov qword ptr [rsi], rcx
0302b4c8 mov qword ptr [rsi + 8], rcx
0302b4cc lea rax, [rsi + 0x10]
0302b4d0 mov qword ptr [rbp + 0x6f], rax
0302b4d4 mov qword ptr [rax], rcx
0302b4d7 mov qword ptr [rax + 8], rcx
0302b4db mov dword ptr [rax + 0xc], ecx
0302b4de lea rax, [rsi + 0x20]
0302b4e2 mov qword ptr [rbp + 0x6f], rax
0302b4e6 mov qword ptr [rax], rcx
0302b4e9 mov qword ptr [rax + 8], rcx
0302b4ed mov dword ptr [rax + 0xc], ecx
0302b4f0 mov eax, 0xffff
0302b4f5 mov word ptr [rsi + 0x30], ax
0302b4f9 mov qword ptr [rbp + 0x6f], rsi
0302b4fd lea rcx, [r13 + 0x1a8]
0302b504 lea rdx, [rbp + 0x6f]
0302b508 call 0x2cd7860
0302b50d mov word ptr [rsi + 0x30], ax
0302b511 movabs rcx, 0xffc0000000000000
0302b51b mov qword ptr [rbp - 1], rcx
0302b51f mov qword ptr [rbp + 7], rcx
0302b523 mov word ptr [rbp + 0xf], ax
0302b527 mov byte ptr [rbp + 0x11], 1
0302b52b mov qword ptr [rbp - 9], rbx
0302b52f mov byte ptr [rbp - 0x39], 0
0302b533 movups xmm0, xmmword ptr [rbp - 0x49]
0302b537 movaps xmmword ptr [rbp - 0x29], xmm0
0302b53b movsd xmm1, qword ptr [rbp - 0x39]
0302b540 movsd qword ptr [rbp - 0x19], xmm1
0302b545 mov rax, qword ptr [rip + 0x2fc5ea4]
0302b54c mov rdx, qword ptr [rax + 0x2b0]
0302b553 mov eax, dword ptr [rip + 0x30af063]
0302b559 imul rcx, rax, 0xf8
0302b560 mov rax, qword ptr [rdx + 0x30]
0302b564 mov rdx, qword ptr [rax + rcx]
0302b568 add rdx, 0x50
0302b56c mov qword ptr [rsp + 0x28], rdx
0302b571 lea rax, [rbp - 9]
0302b575 mov qword ptr [rsp + 0x20], rax
0302b57a lea r9, [rbp - 0x29]
0302b57e lea r8, [rdi + 0xa0]
0302b585 lea rdx, [rbp + 0x77]
0302b589 call 0x2d4d270
0302b58e movzx eax, word ptr [rsi + 0x30]
0302b592 mov word ptr [rdi + 0xd8], ax
0302b599 mov esi, 0xffff
0302b59e cmp word ptr [r12 + 0xca], si
0302b5a7 jne 0x302b5de
0302b5a9 movzx ebx, word ptr [rdi + 0xd8]
0302b5b0 cmp bx, si
0302b5b3 je 0x302b5de
0302b5b5 mov rax, qword ptr [r12]
0302b5b9 mov qword ptr [rbp + 0x6f], rax
0302b5bd mov rcx, qword ptr [r13 + 0x1b0]
0302b5c4 lea r8, [rbp + 0x6f]
0302b5c8 lea rdx, [rbp + 0x7f]
0302b5cc mov rcx, qword ptr [rcx + rbx*8]
0302b5d0 call 0x2c5c930
0302b5d5 mov word ptr [r12 + 0xca], bx
0302b5de inc r15d
0302b5e1 cmp r15d, 0x4b
0302b5e5 jb 0x302b3b0
0302b5eb mov r14d, 1
0302b5f1 xor r15d, r15d
0302b5f4 nop dword ptr [rax]
0302b5f8 nop dword ptr [rax + rax]
0302b600 movsxd rbx, r14d
0302b603 mov rax, qword ptr [rdi + rbx*8 + 0x338]
0302b60b test rax, rax
0302b60e je 0x302b6be
0302b614 cmp dword ptr [rax + 0xc], 0
0302b618 jbe 0x302b6be
0302b61e test r14b, r14b
0302b621 je 0x302b6b2
0302b627 movsx rdx, r14b
0302b62b add rdx, 0x1c
0302b62f lea rdx, [rdi + rdx*8]
0302b633 cmp dword ptr [rdi + 0xd0], -1
0302b63a je 0x302b649
0302b63c cmp byte ptr [rdi + 0xa8], 0x17
0302b643 je 0x302b649
0302b645 mov al, 1
0302b647 jmp 0x302b64b
0302b649 xor eax, eax
0302b64b movss xmm0, dword ptr [rdi + 0x88]
0302b653 mov byte ptr [rsp + 0x28], al
0302b657 movss dword ptr [rsp + 0x20], xmm0
0302b65d mov r9, qword ptr [rdi + 0x80]
0302b664 movzx r8d, r14b
0302b668 mov rcx, rdi
0302b66b call 0x304ff30
0302b670 test rax, rax
0302b673 je 0x302b6b2
0302b675 mov rcx, qword ptr [rdi + rbx*8 + 0x338]
0302b67d mov rdx, qword ptr [rcx]
0302b680 mov qword ptr [rbp - 0x49], rdx
0302b684 test rdx, rdx
0302b687 je 0x302b697
0302b689 movsxd rcx, dword ptr [rcx + 0xc]
0302b68d lea rdx, [rdx + rcx*8]
0302b691 mov qword ptr [rbp - 0x41], rdx
0302b695 jmp 0x302b69b
0302b697 mov qword ptr [rbp - 0x41], r15
0302b69b mov byte ptr [rsp + 0x20], 1
0302b6a0 xor r9d, r9d
0302b6a3 mov r8b, 1
0302b6a6 lea rdx, [rbp - 0x49]
0302b6aa mov rcx, rax
0302b6ad call 0x3028200
0302b6b2 mov rax, qword ptr [rdi + rbx*8 + 0x338]
0302b6ba mov dword ptr [rax + 0xc], r15d
0302b6be inc r14d
0302b6c1 cmp r14d, 0x4b
0302b6c5 jb 0x302b600

; RVA 0x302be60
0302be60 movzx eax, word ptr [rcx + 0xd8]
0302be67 mov ecx, 0xffff
0302be6c mov byte ptr [rdx + 2], 0
0302be70 cmp ax, cx
0302be73 je 0x302be7c
0302be75 mov word ptr [rdx], ax
0302be78 mov byte ptr [rdx + 2], 1
0302be7c mov rax, rdx
0302be7f ret

; RVA 0x2cd47ab
02cd47ab call 0x2cd3c00
02cd47b0 mov rbx, rax
02cd47b3 mov ecx, 0xffff
02cd47b8 movzx eax, word ptr [rdi + 0xca]
02cd47bf cmp ax, cx
02cd47c2 je 0x2cd47fd
02cd47c4 mov rcx, qword ptr [rbx]
02cd47c7 lea r8, [rsp + 0xe0]
02cd47cf mov qword ptr [rsp + 0xe0], rcx
02cd47d7 lea rdx, [rsp + 0xe8]
02cd47df mov rcx, qword ptr [rsi + 0x1b0]
02cd47e6 mov rcx, qword ptr [rcx + rax*8]
02cd47ea call 0x2c5c930
02cd47ef movzx eax, word ptr [rdi + 0xca]
02cd47f6 mov word ptr [rbx + 0xca], ax

; RVA 0x2cd30a0
02cd30a0 mov qword ptr [rsp + 0x10], rbx
02cd30a5 mov qword ptr [rsp + 0x18], rsi
02cd30aa push rdi
02cd30ab sub rsp, 0x60
02cd30af movzx eax, word ptr [rdx + 0xca]
02cd30b6 mov rdi, rcx
02cd30b9 mov ecx, 0xffff
02cd30be mov rsi, rdx
02cd30c1 cmp ax, cx
02cd30c4 je 0x2cd31be
02cd30ca mov r8d, eax
02cd30cd mov rax, qword ptr [rdi + 0x1b0]
02cd30d4 mov rbx, qword ptr [rax + r8*8]
02cd30d8 mov r8, qword ptr [rdx]
02cd30db mov ecx, dword ptr [rbx + 8]
02cd30de test ecx, ecx
02cd30e0 je 0x2cd311d
02cd30e2 xor edx, edx
02cd30e4 mov eax, r8d
02cd30e7 div ecx
02cd30e9 mov rax, qword ptr [rbx]
02cd30ec movsxd rcx, edx
02cd30ef mov edx, dword ptr [rax + rcx*4]
02cd30f2 test edx, edx
02cd30f4 js 0x2cd311d
02cd30f6 mov r9, qword ptr [rbx + 0x20]
02cd30fa nop word ptr [rax + rax]
02cd3100 mov ecx, edx
02cd3102 cmp qword ptr [r9 + rcx*8], r8
02cd3106 je 0x2cd3115
02cd3108 mov rax, qword ptr [rbx + 0x10]
02cd310c mov edx, dword ptr [rax + rcx*4]
02cd310f test edx, edx
02cd3111 jns 0x2cd3100
02cd3113 jmp 0x2cd311d
02cd3115 mov rcx, rbx
02cd3118 call 0x782110
02cd311d cmp dword ptr [rbx + 0x2c], 0
02cd3121 jne 0x2cd31be
02cd3127 mov rax, qword ptr [rip + 0x336925a]
02cd312e mov rdx, qword ptr [rsi + 0x30]
02cd3132 mov rcx, qword ptr [rax]
02cd3135 call 0x2819960
02cd313a test rax, rax
02cd313d je 0x2cd31b2
02cd313f mov rax, qword ptr [rax + 0x10]
02cd3143 movabs rcx, 0xffc0000000000000
02cd314d mov qword ptr [rsp + 0x70], rax
02cd3152 mov qword ptr [rsp + 0x20], rax
02cd3157 mov rax, qword ptr [rip + 0x331e292]
02cd315e mov qword ptr [rsp + 0x28], rcx
02cd3163 mov qword ptr [rsp + 0x30], rcx
02cd3168 movzx ecx, word ptr [rsi + 0xca]
02cd316f mov rdx, qword ptr [rax + 0x2b0]
02cd3176 mov byte ptr [rsp + 0x3a], 0
02cd317b mov word ptr [rsp + 0x38], cx
02cd3180 test rdx, rdx
02cd3183 je 0x2cd319c
02cd3185 mov eax, dword ptr [rip + 0x3407431]
02cd318b imul rcx, rax, 0xf8
02cd3192 mov rax, qword ptr [rdx + 0x30]
02cd3196 mov r9, qword ptr [rcx + rax]
02cd319a jmp 0x2cd319f
02cd319c xor r9d, r9d
02cd319f add r9, 0x50
02cd31a3 lea r8, [rsp + 0x20]
02cd31a8 lea rdx, [rsp + 0x70]
02cd31ad call 0x2d4d4e0
02cd31b2 movzx edx, word ptr [rbx + 0x30]
02cd31b6 mov rcx, rdi
02cd31b9 call 0x2cd2c00

; RVA 0x2cd2c00
02cd2c00 mov r11, rsp
02cd2c03 push rdi
02cd2c04 sub rsp, 0x40
02cd2c08 movzx eax, dx
02cd2c0b mov rdi, rcx
02cd2c0e cmp eax, dword ptr [rcx + 0x1bc]
02cd2c14 jae 0x2cd2d51
02cd2c1a mov rax, qword ptr [rcx + 0x1b0]
02cd2c21 mov qword ptr [r11 + 8], rbx
02cd2c25 mov qword ptr [r11 + 0x10], rbp
02cd2c29 mov qword ptr [r11 - 0x20], r14
02cd2c2d movzx r14d, dx
02cd2c31 mov rbp, qword ptr [rax + r14*8]
02cd2c35 mov rbx, qword ptr [rbp + 0x20]
02cd2c39 test rbx, rbx
02cd2c3c je 0x2cd2cee
02cd2c42 movsxd rax, dword ptr [rbp + 0x2c]
02cd2c46 mov qword ptr [r11 + 0x18], rsi
02cd2c4a lea rsi, [rbx + rax*8]
02cd2c4e cmp rbx, rsi
02cd2c51 je 0x2cd2ce9
02cd2c57 mov qword ptr [r11 - 0x10], r12
02cd2c5b movabs r12, 0x3fffff00000000
02cd2c65 mov qword ptr [r11 - 0x18], r13
02cd2c69 movabs r13, 0xdec1a551f1eddeed
02cd2c73 mov qword ptr [r11 - 0x28], r15
02cd2c77 mov r15d, 0xffff
02cd2c7d nop dword ptr [rax]
02cd2c80 mov r8, qword ptr [rbx]
02cd2c83 test r12, r8
02cd2c86 je 0x2cd2cd1
02cd2c88 cmp r8d, dword ptr [rdi + 0x14]
02cd2c8c jae 0x2cd2cd1
02cd2c8e mov rcx, qword ptr [rdi + 0x20]
02cd2c92 mov rax, r8
02cd2c95 shr rax, 0x20
02cd2c99 mov edx, r8d
02cd2c9c and eax, 0x3fffff
02cd2ca1 cmp eax, dword ptr [rcx + rdx*4]
02cd2ca4 jne 0x2cd2cd1
02cd2ca6 mov rax, qword ptr [rdi + 8]
02cd2caa movsxd rcx, r8d
02cd2cad add rcx, rcx
02cd2cb0 mov rcx, qword ptr [rax + rcx*8]
02cd2cb4 cmp rcx, r13
02cd2cb7 je 0x2cd2cd1
02cd2cb9 test rcx, rcx
02cd2cbc je 0x2cd2cd1
02cd2cbe cmp byte ptr [rcx + 0x41], 0
02cd2cc2 mov word ptr [rcx + 0xca], r15w
02cd2cca je 0x2cd2cd1
02cd2ccc call 0x2cd2d60
02cd2cd1 add rbx, 8
02cd2cd5 cmp rbx, rsi
02cd2cd8 jne 0x2cd2c80
02cd2cda mov r15, qword ptr [rsp + 0x20]
02cd2cdf mov r13, qword ptr [rsp + 0x30]
02cd2ce4 mov r12, qword ptr [rsp + 0x38]
02cd2ce9 mov rsi, qword ptr [rsp + 0x60]
02cd2cee mov eax, dword ptr [rdi + 0x1bc]
02cd2cf4 mov rbx, qword ptr [rsp + 0x50]
02cd2cf9 cmp r14, rax
02cd2cfc jae 0x2cd2d2f
02cd2cfe mov rax, qword ptr [rdi + 0x1b0]
02cd2d05 cmp qword ptr [rax + r14*8], 0
02cd2d0a je 0x2cd2d12
02cd2d0c dec dword ptr [rdi + 0x1c0]
02cd2d12 mov qword ptr [rax + r14*8], 0
02cd2d1a mov ecx, dword ptr [rdi + 0x1bc]
02cd2d20 dec ecx
02cd2d22 mov eax, ecx
02cd2d24 cmp r14, rax
02cd2d27 jne 0x2cd2d2f
02cd2d29 mov dword ptr [rdi + 0x1bc], ecx
02cd2d2f mov rcx, rbp
02cd2d32 call 0x581b70
02cd2d37 call 0x40ea530
02cd2d3c mov rdx, rbp
02cd2d3f mov rcx, rax
02cd2d42 call 0x41705c0
02cd2d47 mov r14, qword ptr [rsp + 0x28]
02cd2d4c mov rbp, qword ptr [rsp + 0x58]

; RVA 0x2cd2df0
02cd2df0 mov rax, rsp
02cd2df3 mov qword ptr [rax + 0x18], rbx
02cd2df7 mov qword ptr [rax + 0x20], rbp
02cd2dfb push rsi
02cd2dfc push rdi
02cd2dfd push r14
02cd2dff sub rsp, 0x60
02cd2e03 mov esi, dword ptr [rcx + 0x54]
02cd2e06 xor ebx, ebx
02cd2e08 movaps xmmword ptr [rax - 0x48], xmm8
02cd2e0d movaps xmm8, xmm3
02cd2e11 mov rdi, r8
02cd2e14 mov r14, rdx
02cd2e17 mov rbp, rcx
02cd2e1a test rsi, rsi
02cd2e1d je 0x2cd2f62
02cd2e23 mov qword ptr [rax + 0x10], r15
02cd2e27 lea r15, [rip + 0x32ca402]
02cd2e2e movaps xmmword ptr [rax - 0x28], xmm6
02cd2e32 xorps xmm6, xmm6
02cd2e35 movaps xmmword ptr [rax - 0x38], xmm7
02cd2e39 movss xmm7, dword ptr [rip + 0x2c4b54f]
02cd2e41 movaps xmmword ptr [rax - 0x58], xmm9
02cd2e46 movss xmm9, dword ptr [rip + 0x2c4ac51]
02cd2e4f nop
02cd2e50 mov rax, qword ptr [rbp + 0x48]
02cd2e54 lea rdx, [rsp + 0x80]
02cd2e5c movaps xmm2, xmm8
02cd2e60 mov rcx, qword ptr [rax + rbx*8]
02cd2e64 mov rax, qword ptr [rcx + 8]
02cd2e68 mov rcx, r14
02cd2e6b mov qword ptr [rsp + 0x80], rax
02cd2e73 call 0x3d30a90
02cd2e78 mov rax, qword ptr [rbp + 0x48]
02cd2e7c mov rcx, qword ptr [rax + rbx*8]
02cd2e80 movss xmm1, dword ptr [rcx + 0x38]
02cd2e85 comiss xmm9, xmm1
02cd2e89 ja 0x2cd2ec5
02cd2e8b mov rax, qword ptr [rdi]
02cd2e8e cmp qword ptr [rcx + 0x18], rax
02cd2e92 jne 0x2cd2e9e
02cd2e94 mov rax, qword ptr [rdi + 8]
02cd2e98 cmp qword ptr [rcx + 0x20], rax
02cd2e9c je 0x2cd2ec5
02cd2e9e movsx rdx, byte ptr [rcx + 0x10]
02cd2ea3 lea eax, [rdx - 1]
02cd2ea6 cmp al, 0x49
02cd2ea8 ja 0x2cd2f3e
02cd2eae mov rdx, qword ptr [r15 + rdx*8 - 8]
02cd2eb3 test rdx, rdx
02cd2eb6 je 0x2cd2f3e
02cd2ebc cmp byte ptr [rdx + 0x114], 0
02cd2ec3 jne 0x2cd2f3e
02cd2ec5 comiss xmm1, xmm6
02cd2ec8 jb 0x2cd2f3e
02cd2eca subss xmm1, xmm0
02cd2ece movss dword ptr [rcx + 0x38], xmm1
02cd2ed3 cmp qword ptr [rdi], 0
02cd2ed7 jne 0x2cd2ee0
02cd2ed9 cmp qword ptr [rdi + 8], 0
02cd2ede je 0x2cd2ee4
02cd2ee0 mov byte ptr [rcx + 0x40], 1
02cd2ee4 comiss xmm6, xmm1
02cd2ee7 jb 0x2cd2f3e
02cd2ee9 movsx edx, byte ptr [rcx + 0x10]
02cd2eed mov dword ptr [rcx + 0x38], 0xbf800000
02cd2ef4 sub edx, 2
02cd2ef7 je 0x2cd2f1c
02cd2ef9 sub edx, 1
02cd2efc je 0x2cd2f1c
02cd2efe sub edx, 2
02cd2f01 je 0x2cd2f18
02cd2f03 sub edx, 1
02cd2f06 je 0x2cd2f18
02cd2f08 cmp edx, 9
02cd2f0b je 0x2cd2f14
02cd2f0d call 0x3028420
02cd2f12 jmp 0x2cd2f3e
02cd2f14 mov dl, 0x1d
02cd2f16 jmp 0x2cd2f1e
02cd2f18 mov dl, 4
02cd2f1a jmp 0x2cd2f1e
02cd2f1c mov dl, 1
02cd2f1e movzx eax, dl
02cd2f21 mov r8, qword ptr [r15 + rax*8 - 8]
02cd2f26 test r8, r8
02cd2f29 je 0x2cd2f36
02cd2f2b movss xmm2, dword ptr [r8 + 0x118]
02cd2f34 jmp 0x2cd2f39
02cd2f36 movaps xmm2, xmm7
02cd2f39 call 0x30291e0
02cd2f3e inc rbx
02cd2f41 cmp rbx, rsi
02cd2f44 jb 0x2cd2e50
02cd2f4a movaps xmm9, xmmword ptr [rsp + 0x20]
02cd2f50 movaps xmm7, xmmword ptr [rsp + 0x40]
02cd2f55 movaps xmm6, xmmword ptr [rsp + 0x50]
02cd2f5a mov r15, qword ptr [rsp + 0x88]

; RVA 0x3028420
03028420 mov qword ptr [rsp + 0x10], rbx
03028425 mov qword ptr [rsp + 0x18], rsi
0302842a push rdi
0302842b sub rsp, 0x30
0302842f mov rax, qword ptr [rcx + 0xd0]
03028436 mov rbx, rcx
03028439 cmp dword ptr [rbx + 0x13c], 0
03028440 mov rcx, qword ptr [rax + 0x170]
03028447 mov rdi, qword ptr [rcx + 0x88]
0302844e mov rsi, qword ptr [rcx + 0x80]
03028455 je 0x30284ef
0302845b mov qword ptr [rsp + 0x40], rbp
03028460 xor ebp, ebp
03028462 movzx eax, byte ptr [rbx + 0x11]
03028466 test al, al
03028468 je 0x3028490
0302846a movzx r9d, ax
0302846e lea rcx, [rbx + 0x10]
03028472 mov rax, qword ptr [rbx + 0x130]
03028479 mov r8, rsi
0302847c mov qword ptr [rsp + 0x20], rcx
03028481 mov rcx, rdi
03028484 mov rdx, qword ptr [rax]
03028487 add rdx, 0x10
0302848b call 0xfe0780
03028490 mov rax, qword ptr [rbx + 0x130]
03028497 mov rcx, qword ptr [rax]
0302849a test rcx, rcx
0302849d je 0x30284a4
0302849f call 0x3027a40
030284a4 mov eax, dword ptr [rbx + 0x13c]
030284aa sub eax, 1
030284ad mov dword ptr [rbx + 0x13c], eax
030284b3 je 0x30284cd
030284b5 mov r8, qword ptr [rbx + 0x130]
030284bc mov rcx, qword ptr [r8]
030284bf lea rdx, [r8 + rax*8]
030284c3 mov rax, qword ptr [r8 + rax*8]
030284c7 mov qword ptr [r8], rax
030284ca mov qword ptr [rdx], rcx
030284cd mov ecx, dword ptr [rbx + 0x13c]
030284d3 mov rax, qword ptr [rbx + 0x130]
030284da mov qword ptr [rax + rcx*8], rbp
030284de cmp dword ptr [rbx + 0x13c], ebp
030284e4 jne 0x3028462
030284ea mov rbp, qword ptr [rsp + 0x40]
030284ef mov rbx, qword ptr [rsp + 0x48]
030284f4 mov rsi, qword ptr [rsp + 0x50]
030284f9 add rsp, 0x30
030284fd pop rdi
030284fe ret

; RVA 0x3027a40
03027a40 mov qword ptr [rsp + 8], rbx
03027a45 mov qword ptr [rsp + 0x10], rbp
03027a4a mov qword ptr [rsp + 0x18], rsi
03027a4f mov qword ptr [rsp + 0x20], rdi
03027a54 push r14
03027a56 sub rsp, 0x30
03027a5a mov rsi, rcx
03027a5d mov eax, dword ptr [rcx + 0x1c]
03027a60 xor r14d, r14d
03027a63 test eax, eax
03027a65 je 0x3027adb
03027a67 mov ebp, eax
03027a69 mov ebx, r14d
03027a6c nop dword ptr [rax]
03027a70 mov rax, qword ptr [rsi + 0x10]
03027a74 lea rdx, [rax + rbx*8]
03027a78 mov rcx, rsi
03027a7b call 0x3067a10
03027a80 inc rbx
03027a83 cmp rbx, rbp
03027a86 jb 0x3027a70
03027a88 mov rax, qword ptr [rip + 0x2fc9961]
03027a8f mov rcx, qword ptr [rax + 0xa8]
03027a96 call 0x2cd8390
03027a9b mov r9, rax
03027a9e mov rdx, qword ptr [rsi + 0x10]
03027aa2 mov qword ptr [rsp + 0x20], rdx
03027aa7 test rdx, rdx
03027aaa je 0x3027abb
03027aac movsxd rcx, dword ptr [rsi + 0x1c]
03027ab0 lea rdx, [rdx + rcx*8]
03027ab4 mov qword ptr [rsp + 0x28], rdx
03027ab9 jmp 0x3027ac0
03027abb mov qword ptr [rsp + 0x28], r14
03027ac0 mov rax, qword ptr [rsi]
03027ac3 cmp byte ptr [rax + 0x10], 0x27
03027ac7 setge dl
03027aca lea r8, [rsp + 0x20]
03027acf mov rcx, r9
03027ad2 call 0x302cbc0
03027ad7 mov dword ptr [rsi + 0x1c], r14d

; RVA 0x3067a10
03067a10 push rsi
03067a12 sub rsp, 0x20
03067a16 mov r9, qword ptr [rcx]
03067a19 mov rsi, rdx
03067a1c mov r8d, dword ptr [rdx + 4]
03067a20 mov rax, qword ptr [r9 + 0xd0]
03067a27 mov rcx, qword ptr [rax + 0x170]
03067a2e mov r10, qword ptr [rcx + 0x80]
03067a35 cmp r8d, -1
03067a39 je 0x3067ae6
03067a3f mov eax, dword ptr [r10 + 0x6c]
03067a43 test eax, eax
03067a45 je 0x3067ae6
03067a4b mov ecx, eax
03067a4d xor edx, edx
03067a4f mov eax, r8d
03067a52 div rcx
03067a55 mov rax, qword ptr [r10 + 0x70]
03067a59 mov ecx, edx
03067a5b mov rax, qword ptr [rax + rcx*8]
03067a5f test rax, rax
03067a62 je 0x3067ae6
03067a68 cmp r8d, dword ptr [rax + 8]
03067a6c je 0x3067a7c
03067a6e mov rax, qword ptr [rax]
03067a71 test rax, rax
03067a74 jne 0x3067a68
03067a76 add rsp, 0x20
03067a7a pop rsi
03067a7b ret
03067a7c mov qword ptr [rsp + 0x38], rdi
03067a81 mov rdi, qword ptr [rax + 0x10]
03067a85 test rdi, rdi
03067a88 je 0x3067ae1
03067a8a cmp byte ptr [r9 + 0x10], 0x27
03067a8f mov rdx, rsi
03067a92 mov qword ptr [rsp + 0x30], rbx
03067a97 mov r9d, 0xffff
03067a9d setge bl
03067aa0 mov rcx, r10
03067aa3 movzx r8d, bl
03067aa7 call 0xe383f0
03067aac mov rdx, qword ptr [rdi + 0x30]
03067ab0 movsx ecx, word ptr [rsi + 2]
03067ab4 movsx eax, word ptr [rsi]
03067ab7 imul ecx, dword ptr [rdx + 8]
03067abb add ecx, eax
03067abd movzx eax, bl
03067ac0 mov rbx, qword ptr [rsp + 0x30]
03067ac5 movsxd r8, ecx
03067ac8 lea rcx, [rip + 0x2e89621]
03067acf shl r8, 4
03067ad3 mov rcx, qword ptr [rcx + rax*8]
03067ad7 add r8, qword ptr [rdx + 0x10]
03067adb not rcx
03067ade and qword ptr [r8], rcx
03067ae1 mov rdi, qword ptr [rsp + 0x38]
03067ae6 add rsp, 0x20
03067aea pop rsi
03067aeb ret

; RVA 0x2cce9a0
02cce9a0 mov qword ptr [rsp + 8], rcx
02cce9a5 push rbp
02cce9a6 push rbx
02cce9a7 push rsi
02cce9a8 push rdi
02cce9a9 push r12
02cce9ab push r14
02cce9ad push r15
02cce9af mov rbp, rsp
02cce9b2 sub rsp, 0x80
02cce9b9 mov rdi, rcx
02cce9bc mov r9d, dword ptr [rip + 0x34340b5]
02cce9c3 call 0x2cd7280
02cce9c8 nop
02cce9c9 xor r12d, r12d
02cce9cc mov qword ptr [rdi + 0x68], r12
02cce9d0 lea rax, [rip + 0x2ad5419]
02cce9d7 mov qword ptr [rdi], rax
02cce9da lea rax, [rip + 0x2ad544f]
02cce9e1 mov qword ptr [rdi + 0x60], rax
02cce9e5 lea rcx, [rdi + 0x70]
02cce9e9 lea rax, [rip + 0x87d0]
02cce9f0 mov qword ptr [rsp + 0x20], rax
02cce9f5 lea r9, [rip - 0x273e18c]
02cce9fc mov edx, 0x10
02ccea01 mov r8d, edx
02ccea04 call 0x4e6614c
02ccea09 nop
02ccea0a mov qword ptr [rdi + 0x170], r12
02ccea11 lea rax, [rdi + 0x178]
02ccea18 mov qword ptr [rbp + 0x48], rax
02ccea1c mov qword ptr [rax], r12
02ccea1f mov qword ptr [rax + 8], r12
02ccea23 mov qword ptr [rdi + 0x190], r12
02ccea2a mov qword ptr [rdi + 0x198], r12
02ccea31 mov dword ptr [rdi + 0x1a0], r12d
02ccea38 mov dword ptr [rdi + 0x1a4], 1
02ccea42 lea rax, [rip + 0x27cb27f]
02ccea49 mov qword ptr [rdi + 0x188], rax
02ccea50 lea rax, [rip + 0x27cb271]
02ccea57 mov qword ptr [rdi + 0x1a8], rax
02ccea5e mov qword ptr [rdi + 0x1b0], r12
02ccea65 mov qword ptr [rdi + 0x1b8], 8
02ccea70 mov dword ptr [rdi + 0x1c0], r12d
02ccea77 mov dword ptr [rdi + 0x1c4], 0x20
02ccea81 lea ecx, [r12 + 8]
02ccea86 call 0x57ea70
02ccea8b mov qword ptr [rdi + 0x1b0], rax
02ccea92 mov edx, r12d
02ccea95 cmp dword ptr [rdi + 0x1b8], r12d
02ccea9c jbe 0x2cceab7
02ccea9e nop
02cceaa0 mov ecx, edx
02cceaa2 mov rax, qword ptr [rdi + 0x1b0]
02cceaa9 mov qword ptr [rax + rcx*8], r12
02cceaad inc edx
02cceaaf cmp edx, dword ptr [rdi + 0x1b8]
02cceab5 jb 0x2cceaa0
02cceab7 lea rax, [rip + 0x27cb20a]
02cceabe mov qword ptr [rdi + 0x1a8], rax
02cceac5 lea rax, [rdi + 0x1c8]
02cceacc mov qword ptr [rbp + 0x48], rax
02ccead0 mov qword ptr [rax], r12
02ccead3 mov qword ptr [rax + 8], r12
02ccead7 lea rbx, [rdi + 0x1d8]
02cceade mov qword ptr [rbp + 0x48], rbx
02cceae2 xorps xmm0, xmm0
02cceae5 movups xmmword ptr [rbp - 0x38], xmm0
02cceae9 movups xmmword ptr [rbp - 0x28], xmm0
02cceaed movups xmmword ptr [rbp - 0x18], xmm0
02cceaf1 lea rax, [rbp - 0x38]
02cceaf5 mov qword ptr [rbp + 0x50], rax
02cceaf9 mov qword ptr [rbp - 0x38], r12
02cceafd mov qword ptr [rbp - 0x30], r12
02cceb01 mov qword ptr [rbp - 0x28], r12
02cceb05 mov qword ptr [rbp - 0x20], r12
02cceb09 mov qword ptr [rbp - 0x18], r12
02cceb0d mov qword ptr [rbp - 0x10], r12
02cceb11 lea rax, [rip + 0x2845470]
02cceb18 mov qword ptr [rbx], rax
02cceb1b movabs rax, 0xffc0000000000000
02cceb25 mov qword ptr [rbx + 8], rax
02cceb29 mov qword ptr [rbx + 0x10], 0x4b18967f
02cceb31 mov word ptr [rbx + 0x18], 0
02cceb37 lea rcx, [rbx + 0x20]
02cceb3b lea rdx, [rbp - 0x38]
02cceb3f call 0xe53ff0
02cceb44 mov dword ptr [rbx + 0x50], r12d
02cceb48 mov word ptr [rbx + 0x54], r12w
02cceb4d mov byte ptr [rbx + 0x56], 0
02cceb51 mov dword ptr [rbx + 0x58], 0x7530
02cceb58 mov qword ptr [rbx + 0x60], r12
02cceb5c lea rcx, [rbp - 0x38]
02cceb60 call 0x580900
02cceb65 lea rax, [rip + 0x2b1a53c]
02cceb6c mov qword ptr [rbx], rax
02cceb6f mov dword ptr [rbx + 0x68], 0x7fff7fff
02cceb76 mov dword ptr [rbx + 0x6c], 0xffffffff
02cceb7d mov qword ptr [rbx + 0x70], r12
02cceb81 mov qword ptr [rbx + 0x78], r12
02cceb85 mov eax, 0xffff
02cceb8a mov word ptr [rbx + 0x80], ax
02cceb91 mov ecx, 0x400
02cceb96 call 0x1113230
02cceb9b mov qword ptr [rbx + 0x88], rax
02cceba2 mov qword ptr [rbx + 0x90], 0x400
02ccebad mov r14d, 2
02ccebb3 mov ecx, r14d
02ccebb6 call 0x57ea70
02ccebbb mov qword ptr [rdi + 0x270], rax
02ccebc2 mov qword ptr [rdi + 0x278], r14
02ccebc9 lea rcx, [rdi + 0x280]
02ccebd0 mov qword ptr [rcx], r12
02ccebd3 mov qword ptr [rcx + 8], r12
02ccebd7 mov edx, 0xfb
02ccebdc call 0xf7d1e0
02ccebe1 nop
02ccebe2 lea rax, [rdi + 0x290]
02ccebe9 mov qword ptr [rbp + 0x48], rax
02ccebed mov qword ptr [rax], r12
02ccebf0 mov qword ptr [rax + 8], r12
02ccebf4 mov dword ptr [rax + 0xc], r12d
02ccebf8 lea rax, [rdi + 0x2a0]
02ccebff mov qword ptr [rbp + 0x48], rax
02ccec03 mov qword ptr [rax], r12
02ccec06 mov qword ptr [rax + 8], r12
02ccec0a mov dword ptr [rax + 0xc], r12d
02ccec0e lea rax, [rdi + 0x2b0]
02ccec15 mov qword ptr [rbp + 0x48], rax
02ccec19 mov qword ptr [rax], r12
02ccec1c mov qword ptr [rax + 8], r12
02ccec20 mov dword ptr [rax + 0xc], r12d
02ccec24 mov r9, rdi
02ccec27 mov r8d, dword ptr [rip + 0x3433e4a]
02ccec2e lea edx, [r14 + 0x1d]
02ccec32 mov rcx, qword ptr [rip + 0x336d697]
02ccec39 call 0x2a3b1d0
02ccec3e mov dword ptr [rdi + 0x27c], r14d
02ccec45 mov rsi, r12
02ccec48 call 0x40ea530
02ccec4d mov qword ptr [rsp + 0x20], 0x10
02ccec56 mov edx, 0x10
02ccec5b mov rcx, rax
02ccec5e call 0x41704e0
02ccec63 mov rbx, rax
02ccec66 mov qword ptr [rbp + 0x48], rax
02ccec6a test rax, rax
02ccec6d je 0x2ccec86
02ccec6f mov ecx, 0x32
02ccec74 call 0x1113230
02ccec79 mov qword ptr [rbx], rax
02ccec7c mov qword ptr [rbx + 8], 0x32
02ccec84 jmp 0x2ccec89
02ccec86 mov rbx, r12
02ccec89 mov rax, qword ptr [rdi + 0x270]
02ccec90 mov qword ptr [rsi + rax], rbx
02ccec94 add rsi, 8
02ccec98 sub r14, 1
02ccec9c jne 0x2ccec48
02ccec9e mov qword ptr [rbp - 0x48], r12
02cceca2 mov qword ptr [rbp - 0x40], r12
02cceca6 mov byte ptr [rbp - 0x38], 1
02ccecaa mov byte ptr [rbp - 0x50], 1
02ccecae lea rcx, [rbp - 0x48]
02ccecb2 call 0x5bc6c0
02ccecb7 call 0x40ea530
02ccecbc mov rdx, qword ptr [rbp - 0x48]
02ccecc0 mov rcx, rax
02ccecc3 call 0x41705c0
02ccecc8 mov qword ptr [rbp - 0x48], r12
02cceccc mov qword ptr [rbp - 0x40], r12
02ccecd0 mov qword ptr [rbp - 0x30], r12
02ccecd4 mov qword ptr [rbp - 0x28], r12
02ccecd8 lea rcx, [rbp - 0x30]
02ccecdc call 0x5bc6c0
02ccece1 call 0x40ea530
02ccece6 mov rdx, qword ptr [rbp - 0x30]
02ccecea mov rcx, rax
02cceced call 0x41705c0
02ccecf2 nop
02ccecf3 lea edx, [r14 + 1]
02ccecf7 lea rcx, [rbp - 0x48]
02ccecfb call 0x2cd9300
02cced00 mov r8d, dword ptr [rbp - 0x3c]
02cced04 inc r8d
02cced07 mov dword ptr [rbp - 0x3c], r8d
02cced0b movsxd rcx, r8d
02cced0e mov r9, qword ptr [rbp - 0x48]
02cced12 lea rax, [r9 + rcx*2]
02cced16 mov word ptr [rcx + rax - 3], 0x209
02cced1d mov byte ptr [rcx + rax - 1], 2
02cced22 mov ecx, dword ptr [rbp - 0x40]
02cced25 cmp ecx, r8d
02cced28 jg 0x2cced4b
02cced2a lea eax, [r8 + 1]
02cced2e lea edx, [rcx + rcx]
02cced31 cmp edx, eax
02cced33 cmovl edx, eax
02cced36 cmp ecx, edx
02cced38 jge 0x2cced4b
02cced3a lea rcx, [rbp - 0x48]
02cced3e call 0x2cd9300
02cced43 mov r8d, dword ptr [rbp - 0x3c]
02cced47 mov r9, qword ptr [rbp - 0x48]
02cced4b inc r8d
02cced4e mov dword ptr [rbp - 0x3c], r8d
02cced52 movsxd rcx, r8d
02cced55 lea rax, [r9 + rcx*2]
02cced59 mov word ptr [rcx + rax - 3], 0x20f
02cced60 mov byte ptr [rcx + rax - 1], 2
02cced65 lea rcx, [rdi + 0x90]
02cced6c lea rdx, [rbp - 0x50]
02cced70 call 0x2cd71f0
02cced75 mov byte ptr [rbp - 0x38], 3
02cced79 mov byte ptr [rbp - 0x50], 3
02cced7d lea rcx, [rbp - 0x48]
02cced81 call 0x5bc6c0
02cced86 call 0x40ea530
02cced8b mov rdx, qword ptr [rbp - 0x48]
02cced8f mov rcx, rax
02cced92 call 0x41705c0
02cced97 mov qword ptr [rbp - 0x48], r12
02cced9b mov qword ptr [rbp - 0x40], r12
02cced9f mov qword ptr [rbp - 0x30], r12
02cceda3 mov qword ptr [rbp - 0x28], r12
02cceda7 lea rcx, [rbp - 0x30]
02ccedab call 0x5bc6c0
02ccedb0 call 0x40ea530
02ccedb5 mov rdx, qword ptr [rbp - 0x30]
02ccedb9 mov rcx, rax
02ccedbc call 0x41705c0
02ccedc1 nop
02ccedc2 mov edx, 1
02ccedc7 lea rcx, [rbp - 0x48]
02ccedcb call 0x2cd9300
02ccedd0 mov eax, dword ptr [rbp - 0x3c]
02ccedd3 inc eax
02ccedd5 mov dword ptr [rbp - 0x3c], eax
02ccedd8 movsxd rdx, eax
02cceddb mov rax, qword ptr [rbp - 0x48]
02cceddf lea rcx, [rax + rdx*2]
02ccede3 mov word ptr [rdx + rcx - 3], 0x101
02ccedea mov byte ptr [rdx + rcx - 1], 1
02ccedef lea rcx, [rdi + 0xc0]
02ccedf6 lea rdx, [rbp - 0x50]
02ccedfa call 0x2cd71f0
02ccedff mov byte ptr [rbp - 0x38], 3
02ccee03 mov byte ptr [rbp - 0x50], 3
02ccee07 xor edx, edx
02ccee09 lea rcx, [rbp - 0x48]
02ccee0d call 0x2cd9300
02ccee12 call 0x40ea530
02ccee17 mov rdx, qword ptr [rbp - 0x48]
02ccee1b mov rcx, rax
02ccee1e call 0x41705c0
02ccee23 mov qword ptr [rbp - 0x48], r12
02ccee27 mov qword ptr [rbp - 0x40], r12
02ccee2b mov qword ptr [rbp - 0x30], r12
02ccee2f mov qword ptr [rbp - 0x28], r12
02ccee33 lea rcx, [rbp - 0x30]
02ccee37 call 0x5bc6c0
02ccee3c call 0x40ea530
02ccee41 mov rdx, qword ptr [rbp - 0x30]
02ccee45 mov rcx, rax
02ccee48 call 0x41705c0
02ccee4d nop
02ccee4e mov edx, 1
02ccee53 lea rcx, [rbp - 0x48]
02ccee57 call 0x2cd9300
02ccee5c mov eax, dword ptr [rbp - 0x3c]
02ccee5f inc eax
02ccee61 mov dword ptr [rbp - 0x3c], eax
02ccee64 movsxd rdx, eax
02ccee67 mov rax, qword ptr [rbp - 0x48]
02ccee6b lea rcx, [rax + rdx*2]
02ccee6f mov word ptr [rdx + rcx - 3], 0x205
02ccee76 mov byte ptr [rdx + rcx - 1], 2
02ccee7b lea rcx, [rdi + 0xd0]
02ccee82 lea rdx, [rbp - 0x50]
02ccee86 call 0x2cd71f0
02ccee8b mov byte ptr [rbp - 0x38], 1
02ccee8f mov byte ptr [rbp - 0x50], 1
02ccee93 lea rcx, [rbp - 0x48]
02ccee97 call 0x5bc6c0
02ccee9c call 0x40ea530
02cceea1 mov rdx, qword ptr [rbp - 0x48]
02cceea5 mov rcx, rax
02cceea8 call 0x41705c0
02cceead mov qword ptr [rbp - 0x48], r12
02cceeb1 mov qword ptr [rbp - 0x40], r12
02cceeb5 mov qword ptr [rbp - 0x30], r12
02cceeb9 mov qword ptr [rbp - 0x28], r12
02cceebd lea rcx, [rbp - 0x30]
02cceec1 call 0x5bc6c0
02cceec6 call 0x40ea530
02cceecb mov rdx, qword ptr [rbp - 0x30]
02cceecf mov rcx, rax
02cceed2 call 0x41705c0
02cceed7 nop
02cceed8 mov edx, 1
02cceedd lea rcx, [rbp - 0x48]
02cceee1 call 0x2cd9300
02cceee6 mov r8d, dword ptr [rbp - 0x3c]
02cceeea inc r8d
02cceeed mov dword ptr [rbp - 0x3c], r8d
02cceef1 movsxd rcx, r8d
02cceef4 mov r9, qword ptr [rbp - 0x48]
02cceef8 lea rax, [r9 + rcx*2]
02cceefc mov word ptr [rcx + rax - 3], 0x209
02ccef03 mov byte ptr [rcx + rax - 1], 2
02ccef08 mov ecx, dword ptr [rbp - 0x40]
02ccef0b cmp ecx, r8d
02ccef0e jg 0x2ccef31
02ccef10 lea eax, [r8 + 1]
02ccef14 lea edx, [rcx + rcx]
02ccef17 cmp edx, eax
02ccef19 cmovl edx, eax
02ccef1c cmp ecx, edx
02ccef1e jge 0x2ccef31
02ccef20 lea rcx, [rbp - 0x48]
02ccef24 call 0x2cd9300
02ccef29 mov r8d, dword ptr [rbp - 0x3c]
02ccef2d mov r9, qword ptr [rbp - 0x48]
02ccef31 inc r8d
02ccef34 mov dword ptr [rbp - 0x3c], r8d
02ccef38 movsxd rcx, r8d
02ccef3b lea rax, [r9 + rcx*2]
02ccef3f mov word ptr [rcx + rax - 3], 0x20f
02ccef46 mov byte ptr [rcx + rax - 1], 2
02ccef4b lea rcx, [rdi + 0xf0]
02ccef52 lea rdx, [rbp - 0x50]
02ccef56 call 0x2cd71f0
02ccef5b mov byte ptr [rbp - 0x38], 1
02ccef5f mov byte ptr [rbp - 0x50], 1
02ccef63 lea rcx, [rbp - 0x48]
02ccef67 call 0x5bc6c0
02ccef6c call 0x40ea530
02ccef71 mov rdx, qword ptr [rbp - 0x48]
02ccef75 mov rcx, rax
02ccef78 call 0x41705c0
02ccef7d mov qword ptr [rbp - 0x48], r12
02ccef81 mov qword ptr [rbp - 0x40], r12
02ccef85 mov qword ptr [rbp - 0x30], r12
02ccef89 mov qword ptr [rbp - 0x28], r12
02ccef8d lea rcx, [rbp - 0x30]
02ccef91 call 0x5bc6c0
02ccef96 call 0x40ea530
02ccef9b mov rdx, qword ptr [rbp - 0x30]
02ccef9f mov rcx, rax
02ccefa2 call 0x41705c0
02ccefa7 nop
02ccefa8 mov edx, 1
02ccefad lea rcx, [rbp - 0x48]
02ccefb1 call 0x2cd9300
02ccefb6 mov r8d, dword ptr [rbp - 0x3c]
02ccefba inc r8d
02ccefbd mov dword ptr [rbp - 0x3c], r8d
02ccefc1 movsxd rcx, r8d
02ccefc4 mov r14, qword ptr [rbp - 0x48]
02ccefc8 lea rax, [r14 + rcx*2]
02ccefcc mov word ptr [rcx + rax - 3], 0x208
02ccefd3 mov byte ptr [rcx + rax - 1], 2
02ccefd8 mov esi, dword ptr [rbp - 0x40]
02ccefdb cmp esi, r8d
02ccefde jg 0x2ccf004
02ccefe0 lea eax, [r8 + 1]
02ccefe4 lea edx, [rsi + rsi]
02ccefe7 cmp edx, eax
02ccefe9 cmovl edx, eax
02ccefec cmp esi, edx
02ccefee jge 0x2ccf004
02cceff0 lea rcx, [rbp - 0x48]
02cceff4 call 0x2cd9300
02cceff9 mov r8d, dword ptr [rbp - 0x3c]
02cceffd mov esi, dword ptr [rbp - 0x40]
02ccf000 mov r14, qword ptr [rbp - 0x48]
02ccf004 lea r15d, [r8 + 1]
02ccf008 mov dword ptr [rbp - 0x3c], r15d
02ccf00c movsxd rcx, r15d
02ccf00f lea rax, [r14 + rcx*2]
02ccf013 mov word ptr [rcx + rax - 3], 0x202
02ccf01a mov byte ptr [rcx + rax - 1], 2
02ccf01f lea rbx, [rdi + 0x100]
02ccf026 mov eax, dword ptr [rbx + 0xc]
02ccf029 mov ecx, dword ptr [rbx + 8]
02ccf02c cmp ecx, eax
02ccf02e jg 0x2ccf046
02ccf030 inc eax
02ccf032 lea edx, [rcx + rcx]
02ccf035 cmp edx, eax
02ccf037 cmovl edx, eax
02ccf03a cmp ecx, edx
02ccf03c jge 0x2ccf046
02ccf03e mov rcx, rbx
02ccf041 call 0xaef930
02ccf046 movsxd rcx, dword ptr [rbx + 0xc]
02ccf04a lea eax, [rcx + 1]
02ccf04d mov dword ptr [rbx + 0xc], eax
02ccf050 lea rdx, [rcx + rcx*2]
02ccf054 mov rcx, qword ptr [rbx]
02ccf057 movzx eax, byte ptr [rbp - 0x50]
02ccf05b mov byte ptr [rcx + rdx*8], al
02ccf05e mov qword ptr [rcx + rdx*8 + 8], r14
02ccf063 mov dword ptr [rcx + rdx*8 + 0x10], esi
02ccf067 mov dword ptr [rcx + rdx*8 + 0x14], r15d
02ccf06c mov byte ptr [rbp - 0x38], 1
02ccf070 mov byte ptr [rbp - 0x50], 1
02ccf074 call 0x40ea530
02ccf079 mov qword ptr [rbp - 0x48], r12
02ccf07d mov qword ptr [rbp - 0x40], r12
02ccf081 mov qword ptr [rbp - 0x30], r12
02ccf085 mov qword ptr [rbp - 0x28], r12
02ccf089 xor edx, edx
02ccf08b lea rcx, [rbp - 0x30]
02ccf08f call 0x2cd9300
02ccf094 call 0x40ea530
02ccf099 mov rdx, qword ptr [rbp - 0x30]
02ccf09d mov rcx, rax
02ccf0a0 call 0x41705c0
02ccf0a5 nop
02ccf0a6 mov edx, 1
02ccf0ab lea rcx, [rbp - 0x48]
02ccf0af call 0x2cd9300
02ccf0b4 mov r8d, dword ptr [rbp - 0x3c]
02ccf0b8 inc r8d
02ccf0bb mov dword ptr [rbp - 0x3c], r8d
02ccf0bf movsxd rcx, r8d
02ccf0c2 mov r9, qword ptr [rbp - 0x48]
02ccf0c6 lea rax, [r9 + rcx*2]
02ccf0ca mov word ptr [rcx + rax - 3], 0x208
02ccf0d1 mov byte ptr [rcx + rax - 1], 2
02ccf0d6 mov ecx, dword ptr [rbp - 0x40]
02ccf0d9 cmp ecx, r8d
02ccf0dc jg 0x2ccf0ff
02ccf0de lea eax, [r8 + 1]
02ccf0e2 lea edx, [rcx + rcx]
02ccf0e5 cmp edx, eax
02ccf0e7 cmovl edx, eax
02ccf0ea cmp ecx, edx
02ccf0ec jge 0x2ccf0ff
02ccf0ee lea rcx, [rbp - 0x48]
02ccf0f2 call 0x2cd9300
02ccf0f7 mov r8d, dword ptr [rbp - 0x3c]
02ccf0fb mov r9, qword ptr [rbp - 0x48]
02ccf0ff inc r8d
02ccf102 mov dword ptr [rbp - 0x3c], r8d
02ccf106 movsxd rcx, r8d
02ccf109 lea rax, [r9 + rcx*2]
02ccf10d mov word ptr [rcx + rax - 3], 0x202
02ccf114 mov byte ptr [rcx + rax - 1], 2
02ccf119 lea rcx, [rdi + 0x160]
02ccf120 lea rdx, [rbp - 0x50]
02ccf124 call 0x2cd71f0
02ccf129 mov byte ptr [rbp - 0x38], 3
02ccf12d mov byte ptr [rbp - 0x50], 3
02ccf131 xor edx, edx
02ccf133 lea rcx, [rbp - 0x48]
02ccf137 call 0x2cd9300
02ccf13c call 0x40ea530
02ccf141 mov rdx, qword ptr [rbp - 0x48]
02ccf145 mov rcx, rax
02ccf148 call 0x41705c0
02ccf14d mov qword ptr [rbp - 0x48], r12
02ccf151 mov qword ptr [rbp - 0x40], r12
02ccf155 mov qword ptr [rbp - 0x30], r12
02ccf159 mov qword ptr [rbp - 0x28], r12
02ccf15d lea rcx, [rbp - 0x30]
02ccf161 call 0x5bc6c0
02ccf166 call 0x40ea530
02ccf16b mov rdx, qword ptr [rbp - 0x30]
02ccf16f mov rcx, rax
02ccf172 call 0x41705c0
02ccf177 nop
02ccf178 mov edx, 1
02ccf17d lea rcx, [rbp - 0x48]
02ccf181 call 0x2cd9300
02ccf186 mov eax, dword ptr [rbp - 0x3c]
02ccf189 inc eax
02ccf18b mov dword ptr [rbp - 0x3c], eax
02ccf18e movsxd rdx, eax
02ccf191 mov rax, qword ptr [rbp - 0x48]
02ccf195 lea rcx, [rax + rdx*2]
02ccf199 mov word ptr [rdx + rcx - 3], 0x101
02ccf1a0 mov byte ptr [rdx + rcx - 1], 1
02ccf1a5 lea rcx, [rdi + 0x140]
02ccf1ac lea rdx, [rbp - 0x50]
02ccf1b0 call 0x2cd71f0
02ccf1b5 mov byte ptr [rbp - 0x38], 3
02ccf1b9 mov byte ptr [rbp - 0x50], 3
02ccf1bd lea rcx, [rbp - 0x48]
02ccf1c1 call 0x5bc6c0
02ccf1c6 call 0x40ea530
02ccf1cb mov rdx, qword ptr [rbp - 0x48]
02ccf1cf mov rcx, rax
02ccf1d2 call 0x41705c0
02ccf1d7 mov qword ptr [rbp - 0x48], r12
02ccf1db mov qword ptr [rbp - 0x40], r12
02ccf1df mov qword ptr [rbp - 0x30], r12
02ccf1e3 mov qword ptr [rbp - 0x28], r12
02ccf1e7 xor edx, edx
02ccf1e9 lea rcx, [rbp - 0x30]
02ccf1ed call 0x2cd9300
02ccf1f2 call 0x40ea530
02ccf1f7 mov rdx, qword ptr [rbp - 0x30]
02ccf1fb mov rcx, rax
02ccf1fe call 0x41705c0
02ccf203 nop
02ccf204 mov edx, 1
02ccf209 lea rcx, [rbp - 0x48]
02ccf20d call 0x2cd9300
02ccf212 mov eax, dword ptr [rbp - 0x3c]
02ccf215 inc eax
02ccf217 mov dword ptr [rbp - 0x3c], eax
02ccf21a movsxd rdx, eax
02ccf21d mov rax, qword ptr [rbp - 0x48]
02ccf221 lea rcx, [rax + rdx*2]
02ccf225 mov word ptr [rdx + rcx - 3], 0x20d
02ccf22c mov byte ptr [rdx + rcx - 1], 2
02ccf231 lea rcx, [rdi + 0x150]
02ccf238 lea rdx, [rbp - 0x50]
02ccf23c call 0x2cd71f0
02ccf241 nop
02ccf242 xor edx, edx
02ccf244 lea rcx, [rbp - 0x48]
02ccf248 call 0x2cd9300
02ccf24d call 0x40ea530
02ccf252 mov rdx, qword ptr [rbp - 0x48]
02ccf256 mov rcx, rax
02ccf259 call 0x41705c0
02ccf25e nop
02ccf25f mov rax, rdi
02ccf262 add rsp, 0x80
02ccf269 pop r15
02ccf26b pop r14
02ccf26d pop r12
02ccf26f pop rdi
02ccf270 pop rsi
02ccf271 pop rbx
02ccf272 pop rbp
02ccf273 ret

; RVA 0x2cd71f0
02cd71f0 mov qword ptr [rsp + 8], rbx
02cd71f5 push rdi
02cd71f6 sub rsp, 0x20
02cd71fa mov rbx, rcx
02cd71fd mov rdi, rdx
02cd7200 mov ecx, dword ptr [rcx + 8]
02cd7203 mov eax, dword ptr [rbx + 0xc]
02cd7206 cmp ecx, eax
02cd7208 jg 0x2cd7220
02cd720a inc eax
02cd720c lea edx, [rcx + rcx]
02cd720f cmp edx, eax
02cd7211 cmovl edx, eax
02cd7214 cmp ecx, edx
02cd7216 jge 0x2cd7220
02cd7218 mov rcx, rbx
02cd721b call 0xaef930
02cd7220 movsxd rcx, dword ptr [rbx + 0xc]
02cd7224 xor r8d, r8d
02cd7227 lea eax, [rcx + 1]
02cd722a mov dword ptr [rbx + 0xc], eax
02cd722d lea rdx, [rcx + rcx*2]
02cd7231 mov rcx, qword ptr [rbx]
02cd7234 movzx eax, byte ptr [rdi]
02cd7237 shl rdx, 3
02cd723b add rcx, rdx
02cd723e mov byte ptr [rcx], al
02cd7240 mov rax, qword ptr [rdi + 8]
02cd7244 mov qword ptr [rcx + 8], rax
02cd7248 mov eax, dword ptr [rdi + 0x10]
02cd724b mov dword ptr [rcx + 0x10], eax
02cd724e mov eax, dword ptr [rdi + 0x14]
02cd7251 mov dword ptr [rcx + 0x14], eax
02cd7254 mov eax, dword ptr [rdi + 0x14]
02cd7257 mov qword ptr [rdi + 8], r8
02cd725b mov dword ptr [rdi + 0x10], r8d
02cd725f mov dword ptr [rcx + 0x14], eax
02cd7262 mov dword ptr [rdi + 0x14], r8d
02cd7266 mov rax, qword ptr [rbx]
02cd7269 mov rbx, qword ptr [rsp + 0x30]
02cd726e add rax, rdx
02cd7271 add rsp, 0x20
02cd7275 pop rdi
02cd7276 ret
02cd7277 int3
02cd7278 int3
02cd7279 int3
02cd727a int3
02cd727b int3
02cd727c int3
02cd727d int3
02cd727e int3
02cd727f int3

; RVA 0x2cd41a0
02cd41a0 mov qword ptr [rsp + 8], rbx
02cd41a5 mov qword ptr [rsp + 0x10], rbp
02cd41aa mov qword ptr [rsp + 0x18], rsi
02cd41af mov qword ptr [rsp + 0x20], rdi
02cd41b4 push r14
02cd41b6 mov r10, qword ptr [rcx + 8]
02cd41ba mov r11, rdx
02cd41bd movzx edi, r8b
02cd41c1 test r10, r10
02cd41c4 je 0x2cd436d
02cd41ca movsxd rbx, dword ptr [rcx + 0x14]
02cd41ce lea rax, [r10 + rbx*2]
02cd41d2 add rbx, rax
02cd41d5 cmp r10, rbx
02cd41d8 je 0x2cd436d
02cd41de movabs rbp, 0xff00000000
02cd41e8 lea r14, [rip - 0x2cd41ef]
02cd41ef mov esi, 0xff000000
02cd41f4 nop dword ptr [rax]
02cd41f8 nop dword ptr [rax + rax]
02cd4200 movsx ecx, byte ptr [r10 + 2]
02cd4205 test ecx, ecx
02cd4207 je 0x2cd430d
02cd420d sub ecx, 1
02cd4210 je 0x2cd4286
02cd4212 cmp ecx, 1
02cd4215 jne 0x2cd4360
02cd421b mov rcx, qword ptr [r11]
02cd421e test dil, dil
02cd4221 je 0x2cd423e
02cd4223 cmp edi, 1
02cd4226 jne 0x2cd4360
02cd422c and rcx, rbp
02cd422f je 0x2cd4360
02cd4235 shr rcx, 0x20
02cd4239 add cl, 0x26
02cd423c jmp 0x2cd424b
02cd423e and rcx, rsi
02cd4241 je 0x2cd4360
02cd4247 shr rcx, 0x18
02cd424b test cl, cl
02cd424d je 0x2cd4360
02cd4253 lea eax, [rcx - 1]
02cd4256 cmp al, 0x49
02cd4258 ja 0x2cd4275
02cd425a movsx rax, cl
02cd425e mov rcx, qword ptr [r14 + rax*8 + 0x5f9d228]
02cd4266 movzx eax, byte ptr [r10]
02cd426a cmp byte ptr [rcx + 0x112], al
02cd4270 jmp 0x2cd435e
02cd4275 movzx eax, byte ptr [r10]
02cd4279 xor ecx, ecx
02cd427b cmp byte ptr [rcx + 0x112], al
02cd4281 jmp 0x2cd435e
02cd4286 mov rcx, qword ptr [r11]
02cd4289 test dil, dil
02cd428c je 0x2cd42e0
02cd428e cmp edi, 1
02cd4291 je 0x2cd42aa
02cd4293 movzx eax, byte ptr [r10]
02cd4297 xor cl, cl
02cd4299 movsx rcx, cl
02cd429d cmp byte ptr [rcx + r14 + 0x552c3d0], al
02cd42a5 jmp 0x2cd435e
02cd42aa and rcx, rbp
02cd42ad jne 0x2cd42c4
02cd42af movzx eax, byte ptr [r10]
02cd42b3 movsx rcx, cl
02cd42b7 cmp byte ptr [rcx + r14 + 0x552c3d0], al
02cd42bf jmp 0x2cd435e
02cd42c4 movzx eax, byte ptr [r10]
02cd42c8 shr rcx, 0x20
02cd42cc add cl, 0x26
02cd42cf movsx rcx, cl
02cd42d3 cmp byte ptr [rcx + r14 + 0x552c3d0], al
02cd42db jmp 0x2cd435e
02cd42e0 and rcx, rsi
02cd42e3 jne 0x2cd42f7
02cd42e5 movzx eax, byte ptr [r10]
02cd42e9 movsx rcx, cl
02cd42ed cmp byte ptr [rcx + r14 + 0x552c3d0], al
02cd42f5 jmp 0x2cd435e
02cd42f7 movzx eax, byte ptr [r10]
02cd42fb shr rcx, 0x18
02cd42ff movsx rcx, cl
02cd4303 cmp byte ptr [rcx + r14 + 0x552c3d0], al
02cd430b jmp 0x2cd435e
02cd430d movsx r8, byte ptr [r10]
02cd4311 lea eax, [r8 - 1]
02cd4315 cmp al, 0x49
02cd4317 ja 0x2cd4342
02cd4319 xor edx, edx
02cd431b xor eax, eax
02cd431d cmp r8b, 0x26
02cd4321 setg dl
02cd4324 test edx, edx
02cd4326 je 0x2cd4339
02cd4328 cmp edx, 1
02cd432b jne 0x2cd4344
02cd432d lea eax, [r8 - 0x26]
02cd4331 cdqe
02cd4333 shl rax, 0x20
02cd4337 jmp 0x2cd4344
02cd4339 mov rax, r8
02cd433c shl rax, 0x18
02cd4340 jmp 0x2cd4344
02cd4342 xor eax, eax
02cd4344 test rsi, r9
02cd4347 je 0x2cd4355
02cd4349 mov ecx, dword ptr [r11]
02cd434c shr rcx, 0x11
02cd4350 test cl, 1
02cd4353 jne 0x2cd4360
02cd4355 mov rcx, qword ptr [r11]
02cd4358 and rcx, r9
02cd435b cmp rcx, rax
02cd435e je 0x2cd4386
02cd4360 add r10, 3
02cd4364 cmp r10, rbx
02cd4367 jne 0x2cd4200
02cd436d xor al, al
02cd436f mov rbx, qword ptr [rsp + 0x10]
02cd4374 mov rbp, qword ptr [rsp + 0x18]
02cd4379 mov rsi, qword ptr [rsp + 0x20]
02cd437e mov rdi, qword ptr [rsp + 0x28]
02cd4383 pop r14
02cd4385 ret
02cd4386 mov al, 1
02cd4388 jmp 0x2cd436f

; RVA 0x2fa9430
02fa9430 mov qword ptr [rsp + 8], rbx
02fa9435 mov qword ptr [rsp + 0x10], rbp
02fa943a mov qword ptr [rsp + 0x18], rsi
02fa943f push rdi
02fa9440 sub rsp, 0x40
02fa9444 mov rdi, rcx
02fa9447 mov ebx, 1
02fa944c xor ebp, ebp
02fa944e nop
02fa9450 movsxd rsi, ebx
02fa9453 mov rax, qword ptr [rdi + rsi*8 + 0x338]
02fa945b test rax, rax
02fa945e je 0x2fa950f
02fa9464 cmp dword ptr [rax + 0xc], ebp
02fa9467 jbe 0x2fa950f
02fa946d test bl, bl
02fa946f je 0x2fa9504
02fa9475 movsx rdx, bl
02fa9479 add rdx, 0x1c
02fa947d cmp dword ptr [rdi + 0xd0], -1
02fa9484 lea rdx, [rdi + rdx*8]
02fa9488 je 0x2fa9497
02fa948a cmp byte ptr [rdi + 0xa8], 0x17
02fa9491 je 0x2fa9497
02fa9493 mov al, 1
02fa9495 jmp 0x2fa9499
02fa9497 xor eax, eax
02fa9499 movss xmm0, dword ptr [rdi + 0x88]
02fa94a1 movzx r8d, bl
02fa94a5 mov r9, qword ptr [rdi + 0x80]
02fa94ac mov rcx, rdi
02fa94af mov byte ptr [rsp + 0x28], al
02fa94b3 movss dword ptr [rsp + 0x20], xmm0
02fa94b9 call 0x304ff30
02fa94be test rax, rax
02fa94c1 je 0x2fa9504
02fa94c3 mov rcx, qword ptr [rdi + rsi*8 + 0x338]
02fa94cb mov rdx, qword ptr [rcx]
02fa94ce mov qword ptr [rsp + 0x30], rdx
02fa94d3 test rdx, rdx
02fa94d6 je 0x2fa94e7
02fa94d8 movsxd rcx, dword ptr [rcx + 0xc]
02fa94dc lea rdx, [rdx + rcx*8]
02fa94e0 mov qword ptr [rsp + 0x38], rdx
02fa94e5 jmp 0x2fa94ec
02fa94e7 mov qword ptr [rsp + 0x38], rbp
02fa94ec xor r9d, r9d
02fa94ef mov byte ptr [rsp + 0x20], 1
02fa94f4 xor r8d, r8d
02fa94f7 lea rdx, [rsp + 0x30]
02fa94fc mov rcx, rax
02fa94ff call 0x3028200
02fa9504 mov rax, qword ptr [rdi + rsi*8 + 0x338]
02fa950c mov dword ptr [rax + 0xc], ebp
02fa950f inc ebx
02fa9511 cmp ebx, 0x4b
02fa9514 jb 0x2fa9450

; RVA 0x3028200
03028200 mov byte ptr [rsp + 0x18], r8b
03028205 push rbp
03028206 push rdi
03028207 push r12
03028209 push r13
0302820b push r14
0302820d push r15
0302820f sub rsp, 0x58
03028213 mov r14, qword ptr [rdx]
03028216 movzx r13d, r9b
0302821a mov rdi, qword ptr [rdx + 8]
0302821e movzx r15d, r8b
03028222 sub rdi, r14
03028225 mov r12, rdx
03028228 sar rdi, 3
0302822c mov rbp, rcx
0302822f test edi, edi
03028231 jle 0x3028404
03028237 cmp dword ptr [rcx + 0x13c], 0
0302823e mov qword ptr [rsp + 0x90], rbx
03028246 mov qword ptr [rsp + 0x50], rsi
0302824b jne 0x302830c
03028251 mov rax, qword ptr [rcx + 0xd0]
03028258 xor ebx, ebx
0302825a mov rcx, qword ptr [rax + 0x170]
03028261 mov r15, qword ptr [rcx + 0x80]
03028268 nop dword ptr [rax + rax]
03028270 movsxd rax, ebx
03028273 mov rcx, r15
03028276 lea rsi, [r14 + rax*8]
0302827a mov rdx, rsi
0302827d call 0xe3df00
03028282 test al, al
03028284 jne 0x302828e
03028286 inc ebx
03028288 cmp ebx, edi
0302828a jl 0x3028270
0302828c jmp 0x3028303
0302828e lea r8, [rsp + 0x20]
03028293 mov qword ptr [rsp + 0x20], 0
0302829c mov rdx, rsi
0302829f mov dword ptr [rsp + 0x28], 0
030282a7 mov rcx, r15
030282aa call 0xe4b8b0
030282af lea rdx, [rsp + 0x20]
030282b4 lea rcx, [rsp + 0x30]
030282b9 call 0xe4fe00
030282be mov eax, dword ptr [rsp + 0x30]
030282c2 mov rcx, rbp
030282c5 cdq
030282c6 mov dword ptr [rsp + 0x9c], 0xffffffff
030282d1 and edx, 0x1f
030282d4 add eax, edx
030282d6 sar eax, 5
030282d9 mov word ptr [rsp + 0x98], ax
030282e1 mov eax, dword ptr [rsp + 0x34]
030282e5 cdq
030282e6 and edx, 0x1f
030282e9 add eax, edx
030282eb lea rdx, [rsp + 0x98]
030282f3 sar eax, 5
030282f6 mov word ptr [rsp + 0x9a], ax
030282fe call 0x3028050
03028303 movzx r15d, byte ptr [rsp + 0xa0]
0302830c cmp dword ptr [rbp + 0x13c], 0
03028313 je 0x30283f7
03028319 mov rbx, qword ptr [rbp + 0x130]
03028320 mov eax, dword ptr [rbp + 0x13c]
03028326 lea rdi, [rbx + rax*8]
0302832a cmp rbx, rdi
0302832d je 0x302839d
0302832f mov r15d, 0x400
03028335 nop word ptr [rax + rax]
03028340 mov rax, qword ptr [r12 + 8]
03028345 sub rax, qword ptr [r12]
03028349 mov r14, qword ptr [rbx]
0302834c sar rax, 3
03028350 lea rcx, [r14 + 0x20]
03028354 cmp eax, r15d
03028357 cmovg eax, r15d
0302835b mov dword ptr [r14 + 0x2c], 0
03028363 movsxd rsi, eax
03028366 mov eax, dword ptr [rcx + 8]
03028369 cmp rsi, rax
0302836c jbe 0x3028376
0302836e mov rdx, rsi
03028371 call 0x1112f00
03028376 mov eax, dword ptr [r14 + 0x18]
0302837a lea rcx, [r14 + 0x10]
0302837e cmp rsi, rax
03028381 jbe 0x302838b
03028383 mov rdx, rsi
03028386 call 0x1112f00
0302838b add rbx, 8
0302838f cmp rbx, rdi
03028392 jne 0x3028340
03028394 movzx r15d, byte ptr [rsp + 0xa0]
0302839d movzx r8d, r15b
030283a1 mov rdx, r12
030283a4 mov rcx, rbp
030283a7 call 0x3028500
030283ac cmp byte ptr [rsp + 0xb0], 0
030283b4 je 0x30283be
030283b6 mov rcx, rbp
030283b9 call 0x3029b20
030283be mov rbx, qword ptr [rbp + 0x130]
030283c5 mov eax, dword ptr [rbp + 0x13c]
030283cb lea rdi, [rbx + rax*8]
030283cf cmp rbx, rdi
030283d2 je 0x30283e5
030283d4 mov rcx, qword ptr [rbx]
030283d7 call 0x3067980
030283dc add rbx, 8
030283e0 cmp rbx, rdi
030283e3 jne 0x30283d4
030283e5 cmp r13b, 0xe
030283e9 je 0x30283f7
030283eb movzx edx, r13b
030283ef mov rcx, rbp
030283f2 call 0x30288d0
030283f7 mov rbx, qword ptr [rsp + 0x90]
030283ff mov rsi, qword ptr [rsp + 0x50]
03028404 add rsp, 0x58
03028408 pop r15
0302840a pop r14
0302840c pop r13
0302840e pop r12
03028410 pop rdi
03028411 pop rbp
03028412 ret

; RVA 0x30288d0
030288d0 mov rax, rsp
030288d3 mov qword ptr [rax + 0x10], rbx
030288d7 mov qword ptr [rax + 0x18], rsi
030288db mov qword ptr [rax + 0x20], rdi
030288df push rbp
030288e0 push r12
030288e2 push r13
030288e4 push r14
030288e6 push r15
030288e8 lea rbp, [rax - 0x1a8]
030288ef sub rsp, 0x280
030288f6 movaps xmmword ptr [rax - 0x38], xmm6
030288fa movaps xmmword ptr [rax - 0x48], xmm7
030288fe movaps xmmword ptr [rax - 0x58], xmm8
03028903 movaps xmmword ptr [rax - 0x68], xmm9
03028908 movaps xmmword ptr [rax - 0x78], xmm10
0302890d movaps xmmword ptr [rax - 0x88], xmm11
03028915 movaps xmmword ptr [rax - 0x98], xmm12
0302891d mov rax, qword ptr [rip + 0x2e9c43c]
03028924 xor rax, rsp
03028927 mov qword ptr [rbp + 0x108], rax
0302892e movzx r9d, dl
03028932 mov byte ptr [rsp + 0x50], dl
03028936 mov r13, rcx
03028939 mov qword ptr [rsp + 0x58], rcx
0302893e mov rsi, qword ptr [rcx + 0xd0]
03028945 mov qword ptr [rbp - 8], rsi
03028949 mov rax, qword ptr [rsi + 0x170]
03028950 test rax, rax
03028953 je 0x302895e
03028955 mov r8, qword ptr [rax + 0x80]
0302895c jmp 0x3028961
0302895e xor r8d, r8d
03028961 mov qword ptr [rbp - 0x70], r8
03028965 cmp byte ptr [rcx + 0x10], 0x27
03028969 setge al
0302896c mov byte ptr [rsp + 0x40], al
03028970 movzx eax, al
03028973 lea rbx, [rip - 0x302897a]
0302897a mov rax, qword ptr [rbx + rax*8 + 0x5ef10f0]
03028982 mov qword ptr [rbp - 0x20], rax
03028986 mov rcx, qword ptr [rip + 0x301ffa3]
0302898d call 0x5ec9a0
03028992 mov qword ptr [rbp - 0x10], rax
03028996 movsx rdx, byte ptr [r13 + 0x10]
0302899b lea ecx, [rdx - 1]
0302899e cmp cl, 0x49
030289a1 ja 0x302908f
030289a7 mov rdx, qword ptr [rbx + rdx*8 + 0x5f9d228]
030289af test rdx, rdx
030289b2 je 0x302908f
030289b8 movzx eax, byte ptr [rdx + 0x112]
030289bf add rax, 7
030289c3 add rax, rax
030289c6 mov r15, qword ptr [rsi + rax*8]
030289ca mov qword ptr [rbp - 0x68], r15
030289ce test r15, r15
030289d1 je 0x302908f
030289d7 movsxd rax, dword ptr [rsi + rax*8 + 0xc]
030289dc lea rcx, [rax + rax*2]
030289e0 lea rbx, [r15 + rcx*8]
030289e4 mov qword ptr [rsp + 0x78], rbx
030289e9 cmp r15, rbx
030289ec je 0x302908f
030289f2 movabs rcx, 0x3fffff00000000
030289fc movabs r11, 0xdec1a551f1eddeed
03028a06 movabs r12, 0xffc0000000000000
03028a10 xorps xmm11, xmm11
03028a14 movss xmm10, dword ptr [rip + 0x28f532f]
03028a1d movss xmm12, dword ptr [rip + 0x28f58ce]
03028a26 cmp byte ptr [r15], r9b
03028a29 je 0x3029064
03028a2f lea rax, [rbp - 0x70]
03028a33 mov qword ptr [rbp + 0xc0], rax
03028a3a lea rax, [rsp + 0x40]
03028a3f mov qword ptr [rbp + 0xc8], rax
03028a46 mov qword ptr [rbp + 0xd0], r13
03028a4d mov qword ptr [rbp + 0xd8], r15
03028a54 lea rax, [rbp - 0x20]
03028a58 mov qword ptr [rbp + 0xe0], rax
03028a5f mov dword ptr [r13 + 0x54], 0
03028a67 mov rsi, qword ptr [r13 + 0x130]
03028a6e mov qword ptr [rsp + 0x60], rsi
03028a73 mov eax, dword ptr [r13 + 0x13c]
03028a7a lea r14, [rsi + rax*8]
03028a7e mov qword ptr [rbp - 0x58], r14
03028a82 cmp r14, rsi
03028a85 je 0x3028ccb
03028a8b movsd xmm6, qword ptr [rbp + 0xe0]
03028a93 movups xmm7, xmmword ptr [rbp + 0xd0]
03028a9a movups xmm8, xmmword ptr [rbp + 0xc0]
03028aa2 mov r15, qword ptr [rsi]
03028aa5 mov qword ptr [rbp - 0x60], r15
03028aa9 xorps xmm0, xmm0
03028aac xor eax, eax
03028aae movups xmmword ptr [rbp + 0xa8], xmm0
03028ab5 mov qword ptr [rbp + 0xb8], rax
03028abc movups xmmword ptr [rbp + 0x88], xmm8
03028ac4 movups xmmword ptr [rbp + 0x98], xmm7
03028acb movsd qword ptr [rbp + 0xa8], xmm6
03028ad3 lea r9, [rip + 0x2ec95a6]
03028ada mov qword ptr [rbp + 0x80], r9
03028ae1 mov rax, qword ptr [r15]
03028ae4 movzx ecx, word ptr [rax + 0xc8]
03028aeb mov word ptr [r15 + 0x30], cx
03028af0 mov rbx, qword ptr [r15 + 0x20]
03028af4 mov eax, dword ptr [r15 + 0x2c]
03028af8 lea rdi, [rbx + rax*8]
03028afc mov qword ptr [rbp - 0x18], rdi
03028b00 cmp rdi, rbx
03028b03 je 0x3028c6f
03028b09 lea r14, [r13 + 0x48]
03028b0d lea rsi, [rip - 0x28afb44]
03028b14 mov rax, qword ptr [r15]
03028b17 mov rcx, qword ptr [rax + 0xd0]
03028b1e mov rax, qword ptr [rcx + 0x170]
03028b25 mov r12, qword ptr [rax + 0x80]
03028b2c movdqa xmm0, xmmword ptr [rip + 0x28f67cc]
03028b34 movdqu xmmword ptr [rbp + 0xc0], xmm0
03028b3c movdqa xmm1, xmmword ptr [rip + 0x28f74cc]
03028b44 movdqu xmmword ptr [rbp + 0xd0], xmm1
03028b4c movdqa xmm0, xmmword ptr [rip + 0x28f747c]
03028b54 movdqu xmmword ptr [rbp + 0xe8], xmm0
03028b5c movdqa xmm1, xmmword ptr [rip + 0x28f677c]
03028b64 movdqu xmmword ptr [rbp + 0xf8], xmm1
03028b6c xor r13d, r13d
03028b6f lea rdi, [rip + 0x3f64a]
03028b76 lea r15, [rip - 0x28afb7d]
03028b7d nop dword ptr [rax]
03028b80 xorps xmm0, xmm0
03028b83 xor eax, eax
03028b85 movups xmmword ptr [rbp + 0x48], xmm0
03028b89 movups xmmword ptr [rbp + 0x58], xmm0
03028b8d movups xmmword ptr [rbp + 0x68], xmm0
03028b91 mov qword ptr [rbp + 0x78], rax
03028b95 lea rax, [rbp + 0x80]
03028b9c mov qword ptr [rbp + 0x60], rax
03028ba0 mov qword ptr [rbp + 0x68], r14
03028ba4 mov qword ptr [rbp + 0x48], rdi
03028ba8 mov qword ptr [rbp + 0x50], r15
03028bac mov qword ptr [rbp + 0x58], rsi
03028bb0 lea rax, [rbp + 0x48]
03028bb4 mov qword ptr [rbp + 0x40], rax
03028bb8 mov ecx, dword ptr [rbp + r13 + 0xe8]
03028bc0 mov eax, dword ptr [rbp + r13 + 0xc0]
03028bc8 mov dword ptr [rbp - 0x40], eax
03028bcb mov dword ptr [rbp - 0x3c], ecx
03028bce mov qword ptr [rbp], 0
03028bd6 xor eax, eax
03028bd8 movups xmmword ptr [rbp + 8], xmm0
03028bdc movups xmmword ptr [rbp + 0x18], xmm0
03028be0 movups xmmword ptr [rbp + 0x28], xmm0
03028be4 mov qword ptr [rbp + 0x38], rax
03028be8 lea r8, [rbp + 8]
03028bec lea rdx, [rbp + 0x48]
03028bf0 lea rcx, [rbp + 0x48]
03028bf4 call 0x779000
03028bf9 mov qword ptr [rbp], rax
03028bfd lea rax, [rbp]
03028c01 mov qword ptr [rsp + 0x38], rax
03028c06 mov byte ptr [rsp + 0x30], 1
03028c0b mov byte ptr [rsp + 0x28], 1
03028c10 xor r9d, r9d
03028c13 lea r8, [rbp - 0x40]
03028c17 mov rdx, rbx
03028c1a mov rcx, r12
03028c1d call 0xe57540
03028c22 nop
03028c23 mov rcx, qword ptr [rbp + 0x40]
03028c27 test rcx, rcx
03028c2a je 0x3028c3a
03028c2c mov rax, qword ptr [rcx + 0x10]
03028c30 xor r8d, r8d
03028c33 lea rdx, [rbp + 0x48]
03028c37 call rax
03028c39 nop
03028c3a add r13, 4
03028c3e cmp r13, 0x20
03028c42 jl 0x3028b80
03028c48 add rbx, 8
03028c4c cmp rbx, qword ptr [rbp - 0x18]
03028c50 mov r15, qword ptr [rbp - 0x60]
03028c54 jne 0x3028b14
03028c5a mov r9, qword ptr [rbp + 0x80]
03028c61 mov rsi, qword ptr [rsp + 0x60]
03028c66 mov r14, qword ptr [rbp - 0x58]
03028c6a mov r13, qword ptr [rsp + 0x58]
03028c6f test r9, r9
03028c72 je 0x3028c87
03028c74 mov rax, qword ptr [r9 + 0x10]
03028c78 xor r8d, r8d
03028c7b lea rdx, [rbp + 0x88]
03028c82 mov rcx, r9
03028c85 call rax
03028c87 mov qword ptr [rbp + 0x80], 0
03028c92 add rsi, 8
03028c96 mov qword ptr [rsp + 0x60], rsi
03028c9b cmp rsi, r14
03028c9e jne 0x3028aa2
03028ca4 mov r15, qword ptr [rbp - 0x68]
03028ca8 movabs r12, 0xffc0000000000000
03028cb2 mov rbx, qword ptr [rsp + 0x78]
03028cb7 movabs rcx, 0x3fffff00000000
03028cc1 movabs r11, 0xdec1a551f1eddeed
03028ccb mov rsi, rbx
03028cce mov qword ptr [rbp - 0x58], rbx
03028cd2 movsxd rax, dword ptr [r13 + 0x54]
03028cd6 mov qword ptr [rsp + 0x60], rax
03028cdb test rax, rax
03028cde je 0x3029064
03028ce4 mov r9, qword ptr [rip + 0x3014355]
03028ceb movsx r10, byte ptr [r15]
03028cef mov r8, qword ptr [r13 + r10*8 + 0x58]
03028cf4 test rcx, r8
03028cf7 je 0x3028d33
03028cf9 cmp r8d, dword ptr [r9 + 0x14]
03028cfd jge 0x3028d33
03028cff mov edx, r8d
03028d02 mov rcx, qword ptr [r9 + 0x20]
03028d06 mov rax, r8
03028d09 shr rax, 0x20
03028d0d and eax, 0x3fffff
03028d12 cmp eax, dword ptr [rcx + rdx*4]
03028d15 jne 0x3028d33
03028d17 movsxd rcx, r8d
03028d1a add rcx, rcx
03028d1d mov rax, qword ptr [r9 + 8]
03028d21 mov rdi, qword ptr [rax + rcx*8]
03028d25 test rdi, rdi
03028d28 je 0x3028d33
03028d2a cmp rdi, r11
03028d2d jne 0x302904c
03028d33 mov rax, r12
03028d36 mov qword ptr [r13 + r10*8 + 0x58], rax
03028d3b mov ebx, dword ptr [r13 + 0xe0]
03028d42 mov r8, r12
03028d45 mov dl, 5
03028d47 mov rcx, r9
03028d4a call 0x2a6fa60
03028d4f mov rdi, rax
03028d52 mov qword ptr [rbp - 0x60], rax
03028d56 test rax, rax
03028d59 je 0x3028d66
03028d5b mov dword ptr [rax + 0x10], ebx
03028d5e mov rax, qword ptr [rbp - 0x10]
03028d62 mov qword ptr [rdi + 0x50], rax
03028d66 mov rbx, rsi
03028d69 mov qword ptr [rsp + 0x78], rbx
03028d6e test rdi, rdi
03028d71 je 0x3029064
03028d77 mov rbx, qword ptr [r13]
03028d7b movzx eax, byte ptr [r13 + 0x10]
03028d80 mov byte ptr [rsp + 0x48], al
03028d84 lea rcx, [rdi + 0xb0]
03028d8b lea rdx, [rsp + 0x48]
03028d90 call 0x2fb2b70
03028d95 mov qword ptr [rax], rbx
03028d98 movzx r9d, byte ptr [r13 + 0x10]
03028d9d cmp r9b, 0x27
03028da1 setge r8b
03028da5 movzx edx, byte ptr [r15]
03028da9 mov rcx, rdi
03028dac call 0x2fb19e0
03028db1 mov rax, qword ptr [r13 + 0x30]
03028db5 mov qword ptr [rdi + 0x98], rax
03028dbc mov dword ptr [rdi + 0xac], 0
03028dc6 movzx eax, byte ptr [r13 + 0x108]
03028dce mov byte ptr [rdi + 0x38], al
03028dd1 movups xmm0, xmmword ptr [r13 + 0x110]
03028dd9 movups xmmword ptr [rdi + 0x40], xmm0
03028ddd mov ebx, 0x7fffffff
03028de2 mov esi, ebx
03028de4 movaps xmm7, xmm11
03028de8 mov r14d, 0x80000001
03028dee mov r13d, r14d
03028df1 movaps xmm6, xmm11
03028df5 xor edi, edi
03028df7 xor r15d, r15d
03028dfa mov rax, qword ptr [rbp - 0x58]
03028dfe mov qword ptr [rsp + 0x78], rax
03028e03 mov r12, qword ptr [rsp + 0x60]
03028e08 nop dword ptr [rax + rax]
03028e10 mov rax, qword ptr [rsp + 0x58]
03028e15 mov rcx, qword ptr [rax + 0x48]
03028e19 mov eax, dword ptr [r15 + rcx]
03028e1d mov dword ptr [rbp - 0x38], eax
03028e20 mov eax, dword ptr [r15 + rcx + 4]
03028e25 mov dword ptr [rbp - 0x34], eax
03028e28 mov qword ptr [rbp - 0x50], 0
03028e30 mov dword ptr [rbp - 0x48], 0
03028e37 lea r8, [rbp - 0x50]
03028e3b lea rdx, [rbp - 0x38]
03028e3f mov rcx, qword ptr [rbp - 0x70]
03028e43 call 0xe4b8b0
03028e48 lea rdx, [rbp - 0x50]
03028e4c lea rcx, [rbp + 0xe8]
03028e53 call 0xe4fe00
03028e58 mov ecx, dword ptr [rbp + 0xe8]
03028e5e cmp ecx, ebx
03028e60 cmovl ebx, ecx
03028e63 mov eax, dword ptr [rbp + 0xec]
03028e69 cmp eax, esi
03028e6b cmovl esi, eax
03028e6e movss xmm1, dword ptr [rbp + 0xf8]
03028e76 movaps xmm0, xmm1
03028e79 minss xmm0, xmm7
03028e7d movaps xmm7, xmm0
03028e80 cmp r14d, ecx
03028e83 cmovl r14d, ecx
03028e87 cmp r13d, eax
03028e8a cmovl r13d, eax
03028e8e maxss xmm1, xmm6
03028e92 movaps xmm6, xmm1
03028e95 inc edi
03028e97 lea r15, [r15 + 8]
03028e9b movsxd rax, edi
03028e9e cmp rax, r12
03028ea1 jb 0x3028e10
03028ea7 cmp esi, r13d
03028eaa mov r15, qword ptr [rbp - 0x68]
03028eae movabs r12, 0xffc0000000000000
03028eb8 mov rdi, qword ptr [rbp - 0x60]
03028ebc jg 0x3028fdb
03028ec2 cmp ebx, r14d
03028ec5 jg 0x3028fdb
03028ecb lea eax, [rbx + r14]
03028ecf movd xmm8, eax
03028ed4 cvtdq2ps xmm8, xmm8
03028ed8 mulss xmm8, xmm10
03028edd addss xmm7, xmm1
03028ee1 mulss xmm7, xmm10
03028ee6 lea eax, [rsi + r13]
03028eea movd xmm9, eax
03028eef cvtdq2ps xmm9, xmm9
03028ef3 mulss xmm9, xmm10
03028ef8 mov qword ptr [rsp + 0x68], 0
03028f01 mov dword ptr [rsp + 0x70], 0
03028f09 movaps xmm6, xmm12
03028f0d xor ebx, ebx
03028f0f xor esi, esi
03028f11 mov r12, qword ptr [rsp + 0x60]
03028f16 mov r13, qword ptr [rsp + 0x58]
03028f1b nop dword ptr [rax + rax]
03028f20 mov rcx, qword ptr [r13 + 0x48]
03028f24 mov eax, dword ptr [rsi + rcx]
03028f27 mov dword ptr [rbp - 0x30], eax
03028f2a mov eax, dword ptr [rsi + rcx + 4]
03028f2e mov dword ptr [rbp - 0x2c], eax
03028f31 mov qword ptr [rbp - 0x80], 0
03028f39 mov dword ptr [rbp - 0x78], 0
03028f40 lea r8, [rbp - 0x80]
03028f44 lea rdx, [rbp - 0x30]
03028f48 mov rcx, qword ptr [rbp - 0x70]
03028f4c call 0xe4b8b0
03028f51 movss xmm5, dword ptr [rbp - 0x80]
03028f56 movaps xmm2, xmm5
03028f59 subss xmm2, xmm8
03028f5e movss xmm3, dword ptr [rbp - 0x7c]
03028f63 movaps xmm1, xmm3
03028f66 subss xmm1, xmm7
03028f6a movss xmm4, dword ptr [rbp - 0x78]
03028f6f movaps xmm0, xmm4
03028f72 subss xmm0, xmm9
03028f77 mulss xmm1, xmm1
03028f7b mulss xmm2, xmm2
03028f7f addss xmm1, xmm2
03028f83 mulss xmm0, xmm0
03028f87 addss xmm1, xmm0
03028f8b comiss xmm6, xmm1
03028f8e jbe 0x3028fa5
03028f90 movaps xmm6, xmm1
03028f93 movss dword ptr [rsp + 0x68], xmm5
03028f99 movss dword ptr [rsp + 0x6c], xmm3
03028f9f movss dword ptr [rsp + 0x70], xmm4
03028fa5 inc ebx
03028fa7 add rsi, 8
03028fab movsxd rax, ebx
03028fae cmp rax, r12
03028fb1 jb 0x3028f20
03028fb7 movsd xmm0, qword ptr [rsp + 0x68]
03028fbd movsd qword ptr [rdi + 0xa0], xmm0
03028fc5 mov eax, dword ptr [rsp + 0x70]
03028fc9 mov dword ptr [rdi + 0xa8], eax
03028fcf movabs r12, 0xffc0000000000000
03028fd9 jmp 0x3028fe0
03028fdb mov r13, qword ptr [rsp + 0x58]
03028fe0 movsx rcx, byte ptr [r15]
03028fe4 mov rax, qword ptr [rdi + 0x70]
03028fe8 mov qword ptr [r13 + rcx*8 + 0x58], rax
03028fed mov rsi, qword ptr [rbp - 8]
03028ff1 mov rax, qword ptr [rsi + 0x170]
03028ff8 mov qword ptr [rdi + 8], rax
03028ffc mov rax, qword ptr [rdi]
03028fff mov rcx, rdi
03029002 call qword ptr [rax + 0x58]
03029005 lea rbx, [rsi + 0x178]
0302900c mov ecx, dword ptr [rbx + 8]
0302900f cmp dword ptr [rbx + 0xc], ecx
03029012 jne 0x302903a
03029014 lea edx, [rcx + 1]
03029017 cmp rdx, rcx
0302901a jbe 0x302903a
0302901c test ecx, ecx
0302901e je 0x3029024
03029020 add ecx, ecx
03029022 jmp 0x3029029
03029024 mov ecx, 1
03029029 mov eax, ecx
0302902b cmp rdx, rax
0302902e cmovb rdx, rax
03029032 mov rcx, rbx
03029035 call 0xe58440
0302903a mov ecx, dword ptr [rbx + 0xc]
0302903d mov rax, qword ptr [rbx]
03029040 mov qword ptr [rax + rcx*8], rdi
03029044 inc dword ptr [rbx + 0xc]
03029047 mov rbx, qword ptr [rsp + 0x78]
0302904c mov rcx, qword ptr [rdi + 0x90]
03029053 mov rax, qword ptr [rcx]
03029056 lea rdx, [r13 + 0x48]
0302905a call qword ptr [rax + 0x18]
0302905d mov byte ptr [rdi + 0x8c], 0
03029064 add r15, 0x18
03029068 mov qword ptr [rbp - 0x68], r15
0302906c cmp r15, rbx
0302906f movzx r9d, byte ptr [rsp + 0x50]
03029075 movabs rcx, 0x3fffff00000000
0302907f movabs r11, 0xdec1a551f1eddeed
03029089 jne 0x3028a26

; RVA 0x302a6a0
0302a6a0 mov qword ptr [rsp + 0x10], rbp
0302a6a5 mov qword ptr [rsp + 0x18], rsi
0302a6aa mov qword ptr [rsp + 0x20], rdi
0302a6af push r14
0302a6b1 sub rsp, 0x20
0302a6b5 mov rax, qword ptr [rcx + 8]
0302a6b9 lea r8, [rip + 0x2ec6a30]
0302a6c0 mov rdi, rcx
0302a6c3 xor r9d, r9d
0302a6c6 mov rsi, rdx
0302a6c9 movzx ebp, byte ptr [rax]
0302a6cc mov rax, qword ptr [rcx]
0302a6cf mov r8, qword ptr [r8 + rbp*8]
0302a6d3 mov r14, qword ptr [rax]
0302a6d6 mov rcx, r14
0302a6d9 call 0xe386c0
0302a6de mov rcx, qword ptr [rdi + 0x10]
0302a6e2 cmp ax, word ptr [rcx + 0xc8]
0302a6e9 jne 0x302a6ef
0302a6eb xor al, al
0302a6ed jmp 0x302a71b
0302a6ef mov qword ptr [rsp + 0x30], rbx
0302a6f4 mov rdx, rsi
0302a6f7 mov rbx, qword ptr [rdi + 0x20]
0302a6fb mov rcx, r14
0302a6fe call 0xe37c10
0302a703 mov r9, qword ptr [rbx]
0302a706 mov rdx, rax
0302a709 mov rcx, qword ptr [rdi + 0x18]
0302a70d movzx r8d, bpl
0302a711 call 0x2cd41a0
0302a716 mov rbx, qword ptr [rsp + 0x30]
0302a71b mov rbp, qword ptr [rsp + 0x38]
0302a720 mov rsi, qword ptr [rsp + 0x40]
0302a725 mov rdi, qword ptr [rsp + 0x48]
0302a72a add rsp, 0x20
0302a72e pop r14
0302a730 ret

; RVA 0x30681c0
030681c0 mov qword ptr [rsp + 8], rbx
030681c5 push rdi
030681c6 sub rsp, 0x20
030681ca mov rdi, rcx
030681cd mov rbx, rdx
030681d0 mov rcx, qword ptr [rcx + 0x18]
030681d4 mov rdx, qword ptr [rdx]
030681d7 mov rax, qword ptr [rcx]
030681da add rcx, 8
030681de mov r8, qword ptr [rax]
030681e1 call r8
030681e4 test al, al
030681e6 je 0x30681f4
030681e8 mov rdx, qword ptr [rbx]
030681eb mov rcx, qword ptr [rdi + 0x20]
030681ef call 0xe5af20
030681f4 mov rbx, qword ptr [rsp + 0x30]
030681f9 mov al, 1
030681fb add rsp, 0x20
030681ff pop rdi
03068200 ret

; RVA 0x2fb0990
02fb0990 push rbx
02fb0992 sub rsp, 0x60
02fb0996 mov rbx, rcx
02fb0999 mov rcx, qword ptr [rcx + 0x90]
02fb09a0 mov rdx, qword ptr [rbx + 8]
02fb09a4 mov rax, qword ptr [rcx]
02fb09a7 mov rdx, qword ptr [rdx + 0x80]
02fb09ae call qword ptr [rax + 8]
02fb09b1 mov rax, qword ptr [rbx + 8]
02fb09b5 lea rcx, [rbx + 0xb0]
02fb09bc mov dword ptr [rbx + 0x104], 0
02fb09c6 mov qword ptr [rsp + 0x28], rbx
02fb09cb mov rdx, qword ptr [rax + 0xa8]
02fb09d2 lea rax, [rsp + 0x70]
02fb09d7 mov qword ptr [rsp + 0x70], rdx
02fb09dc lea rdx, [rsp + 0x20]
02fb09e1 mov qword ptr [rsp + 0x20], rax
02fb09e6 call 0x2fb3070
02fb09eb mov rax, qword ptr [rip + 0x30409fe]
02fb09f2 lea rdx, [rbx + 0xa0]
02fb09f9 mov rcx, qword ptr [rax + 0x2b0]
02fb0a00 mov qword ptr [rsp + 0x30], rcx
02fb0a05 mov qword ptr [rsp + 0x38], rcx
02fb0a0a mov rax, qword ptr [rcx + 0x210]
02fb0a11 mov qword ptr [rsp + 0x40], rax
02fb0a16 lea rax, [rcx + 0x198]
02fb0a1d mov qword ptr [rsp + 0x48], rax
02fb0a22 lea rax, [rcx + 0x308]
02fb0a29 lea rcx, [rsp + 0x30]
02fb0a2e mov qword ptr [rsp + 0x50], rax
02fb0a33 call 0x302d830
02fb0a38 test al, al
02fb0a3a jne 0x2fb0a5d
02fb0a3c lea rdx, [rbx + 0x98]
02fb0a43 lea rcx, [rsp + 0x30]
02fb0a48 call 0xf33600
02fb0a4d test al, al
02fb0a4f jne 0x2fb0a5d
02fb0a51 mov byte ptr [rbx + 0xf0], al
02fb0a57 add rsp, 0x60
02fb0a5b pop rbx
02fb0a5c ret
02fb0a5d mov byte ptr [rbx + 0xf0], 1
02fb0a64 add rsp, 0x60
02fb0a68 pop rbx
02fb0a69 ret

; RVA 0x2fb0a70
02fb0a70 mov qword ptr [rsp + 8], rcx
02fb0a75 push rbp
02fb0a76 push rbx
02fb0a77 push rsi
02fb0a78 push rdi
02fb0a79 push r12
02fb0a7b push r13
02fb0a7d push r14
02fb0a7f push r15
02fb0a81 lea rbp, [rsp - 0x1f]
02fb0a86 sub rsp, 0xc8
02fb0a8d mov r13, rcx
02fb0a90 mov dword ptr [rbp + 0x7f], 0x7fff7fff
02fb0a97 mov dword ptr [rbp + 0x83], 0xffffffff
02fb0aa1 mov rcx, qword ptr [rcx + 0x90]
02fb0aa8 mov rax, qword ptr [rcx]
02fb0aab lea rdx, [rbp + 0x7f]
02fb0aaf call qword ptr [rax + 0x10]
02fb0ab2 test al, al
02fb0ab4 je 0x2fb1131
02fb0aba mov rax, qword ptr [r13 + 8]
02fb0abe mov rdi, qword ptr [rax + 0x80]
02fb0ac5 mov r11d, dword ptr [rbp + 0x83]
02fb0acc cmp r11d, -1
02fb0ad0 je 0x2fb112d
02fb0ad6 mov ecx, dword ptr [rdi + 0x6c]
02fb0ad9 test ecx, ecx
02fb0adb je 0x2fb112d
02fb0ae1 mov eax, r11d
02fb0ae4 xor edx, edx
02fb0ae6 div rcx
02fb0ae9 mov ecx, edx
02fb0aeb mov rax, qword ptr [rdi + 0x70]
02fb0aef mov r10, qword ptr [rax + rcx*8]
02fb0af3 mov rax, r10
02fb0af6 test r10, r10
02fb0af9 je 0x2fb112d
02fb0aff nop
02fb0b00 cmp r11d, dword ptr [rax + 8]
02fb0b04 je 0x2fb0b15
02fb0b06 mov rax, qword ptr [rax]
02fb0b09 test rax, rax
02fb0b0c jne 0x2fb0b00
02fb0b0e mov al, 1
02fb0b10 jmp 0x2fb1133
02fb0b15 mov rcx, qword ptr [rax + 0x10]
02fb0b19 test rcx, rcx
02fb0b1c je 0x2fb112d
02fb0b22 mov rcx, qword ptr [rcx + 0x30]
02fb0b26 movsx esi, word ptr [rbp + 0x81]
02fb0b2d movsx r15d, word ptr [rbp + 0x7f]
02fb0b32 mov eax, esi
02fb0b34 imul eax, dword ptr [rcx + 8]
02fb0b38 add eax, r15d
02fb0b3b movsxd r12, eax
02fb0b3e shl r12, 4
02fb0b42 add r12, qword ptr [rcx + 0x10]
02fb0b46 mov qword ptr [rbp - 0x61], r12
02fb0b4a je 0x2fb112d
02fb0b50 mov rax, qword ptr [r12]
02fb0b54 movzx ebx, byte ptr [r13 + 0x86]
02fb0b5c lea r9, [rip - 0x2fb0b63]
02fb0b63 mov ecx, 0xff000000
02fb0b68 movabs r8, 0xff00000000
02fb0b72 test ebx, ebx
02fb0b74 je 0x2fb0c83
02fb0b7a cmp ebx, 1
02fb0b7d je 0x2fb0c44
02fb0b83 mov byte ptr [rbp + 0x6f], 0
02fb0b87 movzx r9d, byte ptr [r13 + 0x84]
02fb0b8f mov rdx, rax
02fb0b92 xor r14b, r14b
02fb0b95 test ebx, ebx
02fb0b97 je 0x2fb0c37
02fb0b9d cmp ebx, 1
02fb0ba0 je 0x2fb0c63
02fb0ba6 lea r9, [rip - 0x2fb0bad]
02fb0bad mov qword ptr [rbp - 0x59], rdx
02fb0bb1 xor ecx, ecx
02fb0bb3 mov r8d, 8
02fb0bb9 test bl, bl
02fb0bbb cmove ecx, r8d
02fb0bbf mov r8, rdx
02fb0bc2 and r8, qword ptr [rcx + r9 + 0x5ef10f0]
02fb0bca mov qword ptr [rbp - 0x51], r8
02fb0bce xor rax, rdx
02fb0bd1 movabs rcx, 0xffff000000
02fb0bdb test rcx, rax
02fb0bde je 0x2fb112d
02fb0be4 mov cl, 1
02fb0be6 call 0xfc5ff0
02fb0beb movzx r9d, al
02fb0bef mov rdx, qword ptr [r12]
02fb0bf3 call 0xfc5ff0
02fb0bf8 cmp r9b, 0x2b
02fb0bfc jne 0x2fb0f3b
02fb0c02 cmp al, r9b
02fb0c05 je 0x2fb0f3b
02fb0c0b xor ebx, ebx
02fb0c0d mov qword ptr [rbp - 0x69], rbx
02fb0c11 mov qword ptr [rbp - 0x79], rbx
02fb0c15 mov qword ptr [rbp - 0x71], rbx
02fb0c19 xor r8d, r8d
02fb0c1c nop dword ptr [rax]
02fb0c20 cmp r11d, dword ptr [r10 + 8]
02fb0c24 je 0x2fb0ce1
02fb0c2a mov r10, qword ptr [r10]
02fb0c2d test r10, r10
02fb0c30 jne 0x2fb0c20
02fb0c32 jmp 0x2fb0d39
02fb0c37 mov r8, rax
02fb0c3a and r8, rcx
02fb0c3d jne 0x2fb0cb0
02fb0c3f jmp 0x2fb0ba6
02fb0c44 mov r14, rax
02fb0c47 and r14, r8
02fb0c4a je 0x2fb0c54
02fb0c4c shr r14, 0x20
02fb0c50 add r14b, 0x26
02fb0c54 mov byte ptr [rbp + 0x6f], r14b
02fb0c58 movzx r9d, byte ptr [r13 + 0x84]
02fb0c60 mov rdx, rax
02fb0c63 mov r8, rdx
02fb0c66 movabs rcx, 0xff00000000
02fb0c70 and r8, rcx
02fb0c73 je 0x2fb0ba6
02fb0c79 shr r8, 0x20
02fb0c7d add r8b, 0x26
02fb0c81 jmp 0x2fb0cb4
02fb0c83 mov r14, rax
02fb0c86 and r14, rcx
02fb0c89 mov rdx, rax
02fb0c8c jne 0x2fb0c9a
02fb0c8e xor r14b, r14b
02fb0c91 mov byte ptr [rbp + 0x6f], r14b
02fb0c95 jmp 0x2fb0bad
02fb0c9a shr r14, 0x18
02fb0c9e mov byte ptr [rbp + 0x6f], r14b
02fb0ca2 movzx r9d, byte ptr [r13 + 0x84]
02fb0caa mov r8, rax
02fb0cad and r8, rcx
02fb0cb0 shr r8, 0x18
02fb0cb4 cmp r8b, 1
02fb0cb8 jl 0x2fb0ba6
02fb0cbe movsx rcx, r9b
02fb0cc2 imul rdx, rcx, 0x4b
02fb0cc6 movsx rcx, r8b
02fb0cca add rdx, rcx
02fb0ccd lea r9, [rip - 0x2fb0cd4]
02fb0cd4 mov rdx, qword ptr [r9 + rdx*8 + 0x5eef020]
02fb0cdc jmp 0x2fb0bad
02fb0ce1 mov rcx, qword ptr [r10 + 0x10]
02fb0ce5 test rcx, rcx
02fb0ce8 je 0x2fb0d39
02fb0cea mov rcx, qword ptr [rcx + 0x30]
02fb0cee imul esi, dword ptr [rcx + 8]
02fb0cf2 lea eax, [r15 + rsi]
02fb0cf6 cdqe
02fb0cf8 shl rax, 4
02fb0cfc add rax, qword ptr [rcx + 0x10]
02fb0d00 movzx ecx, word ptr [rax + 0xc]
02fb0d04 mov eax, 0xffff
02fb0d09 cmp cx, ax
02fb0d0c je 0x2fb0d1d
02fb0d0e cmp dword ptr [rdi + 0x24], ecx
02fb0d11 jbe 0x2fb0d1d
02fb0d13 mov rax, qword ptr [rdi + 0x18]
02fb0d17 mov rdx, qword ptr [rax + rcx*8]
02fb0d1b jmp 0x2fb0d1f
02fb0d1d xor edx, edx
02fb0d1f test rdx, rdx
02fb0d22 je 0x2fb0d39
02fb0d24 lea rcx, [rbp - 0x79]
02fb0d28 call 0x2faeec0
02fb0d2d mov r8d, dword ptr [rbp - 0x6d]
02fb0d31 mov rbx, qword ptr [rbp - 0x79]
02fb0d35 mov qword ptr [rbp - 0x69], rbx
02fb0d39 test rbx, rbx
02fb0d3c je 0x2fb0d47
02fb0d3e movsxd rax, r8d
02fb0d41 lea rax, [rbx + rax*8]
02fb0d45 jmp 0x2fb0d49
02fb0d47 xor eax, eax
02fb0d49 mov qword ptr [rbp + 0x77], rax
02fb0d4d cmp rbx, rax
02fb0d50 je 0x2fb0ef9
02fb0d56 mov rsi, rbx
02fb0d59 nop dword ptr [rax]
02fb0d60 mov rdx, qword ptr [rsi]
02fb0d63 cmp rdx, qword ptr [rip + 0x2f3b986]
02fb0d6a jne 0x2fb0d7d
02fb0d6c movups xmm0, xmmword ptr [rip + 0x2f43ca5]
02fb0d73 movups xmmword ptr [rbp - 1], xmm0
02fb0d77 lea rax, [rbp - 1]
02fb0d7b jmp 0x2fb0d93
02fb0d7d mov rax, qword ptr [rip + 0x308b604]
02fb0d84 mov rcx, qword ptr [rax]
02fb0d87 mov qword ptr [rbp - 0x39], rdx
02fb0d8b mov qword ptr [rbp - 0x31], rcx
02fb0d8f lea rax, [rbp - 0x39]
02fb0d93 movups xmm0, xmmword ptr [rax]
02fb0d96 movups xmmword ptr [rbp - 0x49], xmm0
02fb0d9a mov rdx, qword ptr [rbp - 0x49]
02fb0d9e mov rbx, qword ptr [rax + 8]
02fb0da2 mov rcx, rbx
02fb0da5 call 0x2819960
02fb0daa test rax, rax
02fb0dad je 0x2fb0ed7
02fb0db3 mov rdi, qword ptr [rax + 0x130]
02fb0dba test rdi, rdi
02fb0dbd je 0x2fb0ee3
02fb0dc3 lea rdx, [rbp - 0x49]
02fb0dc7 mov rcx, rbx
02fb0dca call 0x784340
02fb0dcf test al, al
02fb0dd1 jne 0x2fb0ee3
02fb0dd7 lea rdx, [rbp - 0x19]
02fb0ddb lea rcx, [rip + 0x2f3c0c2]
02fb0de2 call 0x40f7ea0
02fb0de7 mov rbx, qword ptr [rdi + 0x20]
02fb0deb mov eax, dword ptr [rdi + 0x2c]
02fb0dee lea rdi, [rbx + rax*8]
02fb0df2 cmp rdi, rbx
02fb0df5 je 0x2fb0ed7
02fb0dfb mov r13d, dword ptr [rbp - 0x11]
02fb0dff nop
02fb0e00 mov r15, qword ptr [rbx]
02fb0e03 test byte ptr [r15 + 0x100], 0x20
02fb0e0b je 0x2fb0e12
02fb0e0d xor r12b, r12b
02fb0e10 jmp 0x2fb0e21
02fb0e12 mov rax, qword ptr [r15]
02fb0e15 mov rcx, r15
02fb0e18 call qword ptr [rax + 0xa8]
02fb0e1e mov r12b, 1
02fb0e21 lea rcx, [r15 + 0x50]
02fb0e25 lea rdx, [rbp - 0x29]
02fb0e29 call 0x40f7ea0
02fb0e2e mov r11d, dword ptr [rbp - 0x21]
02fb0e32 cmp r11d, r13d
02fb0e35 jne 0x2fb0ec6
02fb0e3b mov eax, r11d
02fb0e3e cmovg eax, r13d
02fb0e42 movsxd r9, eax
02fb0e45 test eax, eax
02fb0e47 jle 0x2fb0e79
02fb0e49 mov rcx, qword ptr [rbp - 0x29]
02fb0e4d mov r8, rcx
02fb0e50 neg r8
02fb0e53 mov r10, qword ptr [rbp - 0x19]
02fb0e57 add r10, r8
02fb0e5a nop word ptr [rax + rax]
02fb0e60 movzx eax, byte ptr [r10 + rcx]
02fb0e65 cmp byte ptr [rcx], al
02fb0e67 jne 0x2fb0f74
02fb0e6d inc rcx
02fb0e70 lea rax, [r8 + rcx]
02fb0e74 cmp rax, r9
02fb0e77 jl 0x2fb0e60
02fb0e79 xor r8d, r8d
02fb0e7c xor ecx, ecx
02fb0e7e cmp r11d, r13d
02fb0e81 setg cl
02fb0e84 xor eax, eax
02fb0e86 cmp r11d, r13d
02fb0e89 setl al
02fb0e8c sub ecx, eax
02fb0e8e lea eax, [rcx + r8*2]
02fb0e92 test eax, eax
02fb0e94 jne 0x2fb0ec6
02fb0e96 test r12b, r12b
02fb0e99 je 0x2fb0ec6
02fb0e9b lea rcx, [rip + 0x2834986]
02fb0ea2 call 0x5dbb60
02fb0ea7 test al, al
02fb0ea9 je 0x2fb0f88
02fb0eaf movabs rax, 0xffc0000000000000
02fb0eb9 cmp qword ptr [r15 + 0xa8], rax
02fb0ec0 je 0x2fb0f88
02fb0ec6 add rbx, 8
02fb0eca cmp rdi, rbx
02fb0ecd jne 0x2fb0e00
02fb0ed3 mov r13, qword ptr [rbp + 0x67]
02fb0ed7 lea rdx, [rbp - 0x49]
02fb0edb mov rcx, r13
02fb0ede call 0x2fb2460
02fb0ee3 add rsi, 8
02fb0ee7 cmp rsi, qword ptr [rbp + 0x77]
02fb0eeb jne 0x2fb0d60
02fb0ef1 mov rbx, qword ptr [rbp - 0x69]
02fb0ef5 mov r12, qword ptr [rbp - 0x61]
02fb0ef9 cmp dword ptr [rbp - 0x71], 0
02fb0efd je 0x2fb0f2a
02fb0eff call 0x40ea530
02fb0f04 mov rdx, rbx
02fb0f07 mov rcx, rax
02fb0f0a call 0x41705c0
02fb0f0f call 0x40ea530
02fb0f14 mov qword ptr [rsp + 0x20], 0x10
02fb0f1d xor edx, edx
02fb0f1f mov rcx, rax
02fb0f22 call 0x41704e0
02fb0f27 mov rbx, rax
02fb0f2a call 0x40ea530
02fb0f2f mov rdx, rbx
02fb0f32 mov rcx, rax
02fb0f35 call 0x41705c0
02fb0f3a nop
02fb0f3b mov r9b, 1
02fb0f3e lea r8, [rbp - 0x59]
02fb0f42 mov rdx, r12
02fb0f45 lea rcx, [rbp + 0x67]
02fb0f49 call 0xfc6490
02fb0f4e xor esi, esi
02fb0f50 mov rbx, qword ptr [rbp + 0x67]
02fb0f54 mov r15, qword ptr [rbp - 0x51]
02fb0f58 nop dword ptr [rax + rax]
02fb0f60 movzx ecx, sil
02fb0f64 test sil, sil
02fb0f67 je 0x2fb0fb3
02fb0f69 cmp ecx, 1
02fb0f6c je 0x2fb0f91
02fb0f6e mov byte ptr [rbp + 0x67], 0
02fb0f72 jmp 0x2fb0fd3
02fb0f74 mov eax, 0xffffffff
02fb0f79 mov r8d, 1
02fb0f7f cmovl r8d, eax
02fb0f83 jmp 0x2fb0e7c
02fb0f88 mov r13, qword ptr [rbp + 0x67]
02fb0f8c jmp 0x2fb0ee3
02fb0f91 mov rdi, rbx
02fb0f94 movabs rax, 0xff00000000
02fb0f9e and rdi, rax
02fb0fa1 jne 0x2fb0fa9
02fb0fa3 mov byte ptr [rbp + 0x67], dil
02fb0fa7 jmp 0x2fb0fd3
02fb0fa9 shr rdi, 0x20
02fb0fad add dil, 0x26
02fb0fb1 jmp 0x2fb0fca
02fb0fb3 mov rdi, rbx
02fb0fb6 mov eax, 0xff000000
02fb0fbb and rdi, rax
02fb0fbe jne 0x2fb0fc6
02fb0fc0 mov byte ptr [rbp + 0x67], dil
02fb0fc4 jmp 0x2fb0fd3
02fb0fc6 shr rdi, 0x18
02fb0fca mov byte ptr [rbp + 0x67], dil
02fb0fce test dil, dil
02fb0fd1 jne 0x2fb1042
02fb0fd3 cmp byte ptr [r13 + 0x86], sil
02fb0fda je 0x2fb0fe5
02fb0fdc test r15, r15
02fb0fdf je 0x2fb1122
02fb0fe5 movzx edi, sil
02fb0fe9 add rdi, 0xd
02fb0fed shl rdi, 4
02fb0ff1 add rdi, r13
02fb0ff4 mov ecx, dword ptr [rdi + 8]
02fb0ff7 cmp dword ptr [rdi + 0xc], ecx
02fb0ffa jne 0x2fb1022
02fb0ffc lea edx, [rcx + 1]
02fb0fff cmp rdx, rcx
02fb1002 jbe 0x2fb1022
02fb1004 test ecx, ecx
02fb1006 je 0x2fb100c
02fb1008 add ecx, ecx
02fb100a jmp 0x2fb1011
02fb100c mov ecx, 1
02fb1011 mov eax, ecx
02fb1013 cmp rdx, rax
02fb1016 cmovb rdx, rax
02fb101a mov rcx, rdi
02fb101d call 0x1112f00
02fb1022 mov ecx, dword ptr [rdi + 0xc]
02fb1025 mov rax, qword ptr [rdi]
02fb1028 lea rdx, [rax + rcx*8]
02fb102c mov eax, dword ptr [rbp + 0x7f]
02fb102f mov dword ptr [rdx], eax
02fb1031 mov eax, dword ptr [rbp + 0x83]
02fb1037 mov dword ptr [rdx + 4], eax
02fb103a inc dword ptr [rdi + 0xc]
02fb103d jmp 0x2fb1122
02fb1042 xor ecx, ecx
02fb1044 mov r9d, dword ptr [r13 + 0x104]
02fb104b test r9d, r9d
02fb104e je 0x2fb106b
02fb1050 mov r10, qword ptr [r13 + 0xf8]
02fb1057 cmp byte ptr [rcx + r10], r14b
02fb105b je 0x2fb1066
02fb105d inc ecx
02fb105f cmp ecx, r9d
02fb1062 jb 0x2fb1057
02fb1064 jmp 0x2fb106b
02fb1066 cmp ecx, -1
02fb1069 jne 0x2fb107e
02fb106b lea rcx, [r13 + 0x108]
02fb1072 lea rdx, [rbp + 0x6f]
02fb1076 call 0x2fb2e30
02fb107b mov byte ptr [rax], dil
02fb107e lea rcx, [r13 + 0xc0]
02fb1085 lea rdx, [rbp + 0x67]
02fb1089 call 0x2fb2d40
02fb108e mov rdi, rax
02fb1091 mov edx, dword ptr [rax + 8]
02fb1094 cmp dword ptr [rax + 0xc], edx
02fb1097 jne 0x2fb10c3
02fb1099 lea r8d, [rdx + 1]
02fb109d cmp r8, rdx
02fb10a0 jbe 0x2fb10c3
02fb10a2 test edx, edx
02fb10a4 je 0x2fb10aa
02fb10a6 add edx, edx
02fb10a8 jmp 0x2fb10af
02fb10aa mov edx, 1
02fb10af mov eax, edx
02fb10b1 cmp r8, rax
02fb10b4 cmovb r8, rax
02fb10b8 mov rdx, r8
02fb10bb mov rcx, rdi
02fb10be call 0x1112f00
02fb10c3 mov ecx, dword ptr [rdi + 0xc]
02fb10c6 mov rax, qword ptr [rdi]
02fb10c9 lea rdx, [rax + rcx*8]
02fb10cd mov eax, dword ptr [rbp + 0x7f]
02fb10d0 mov dword ptr [rdx], eax
02fb10d2 mov eax, dword ptr [rbp + 0x83]
02fb10d8 mov dword ptr [rdx + 4], eax
02fb10db inc dword ptr [rdi + 0xc]
02fb10de mov eax, dword ptr [r13 + 0x6c]
02fb10e2 mov ecx, dword ptr [r13 + 0x68]
02fb10e6 cmp ecx, eax
02fb10e8 jg 0x2fb1101
02fb10ea inc eax
02fb10ec lea edx, [rcx + rcx]
02fb10ef cmp edx, eax
02fb10f1 cmovl edx, eax
02fb10f4 cmp ecx, edx
02fb10f6 jge 0x2fb1101
02fb10f8 lea rcx, [r13 + 0x60]
02fb10fc call 0x6cf600
02fb1101 movsxd rcx, dword ptr [r13 + 0x6c]
02fb1105 lea eax, [rcx + 1]
02fb1108 mov dword ptr [r13 + 0x6c], eax
02fb110c mov rax, qword ptr [r13 + 0x60]
02fb1110 lea rdx, [rax + rcx*8]
02fb1114 mov eax, dword ptr [rbp + 0x7f]
02fb1117 mov dword ptr [rdx], eax
02fb1119 mov eax, dword ptr [rbp + 0x83]
02fb111f mov dword ptr [rdx + 4], eax
02fb1122 inc esi
02fb1124 cmp esi, 2
02fb1127 jb 0x2fb0f60
02fb112d mov al, 1
02fb112f jmp 0x2fb1133
02fb1131 xor al, al
02fb1133 add rsp, 0xc8
02fb113a pop r15
02fb113c pop r14
02fb113e pop r13
02fb1140 pop r12
02fb1142 pop rdi
02fb1143 pop rsi
02fb1144 pop rbx
02fb1145 pop rbp
02fb1146 ret
02fb1147 int3
02fb1148 int3
02fb1149 int3
02fb114a int3
02fb114b int3
02fb114c int3
02fb114d int3
02fb114e int3
02fb114f int3

; RVA 0x2fb1150
02fb1150 mov qword ptr [rsp + 0x20], rbx
02fb1155 push rbp
02fb1156 push rsi
02fb1157 push rdi
02fb1158 push r12
02fb115a push r13
02fb115c push r14
02fb115e push r15
02fb1160 mov rbp, rsp
02fb1163 sub rsp, 0x80
02fb116a movaps xmmword ptr [rsp + 0x70], xmm6
02fb116f mov rsi, rcx
02fb1172 mov rax, qword ptr [rcx + 8]
02fb1176 mov r14, qword ptr [rax + 0xa8]
02fb117d xor r13d, r13d
02fb1180 mov edi, r13d
02fb1183 lea rbx, [rcx + 0xd0]
02fb118a nop word ptr [rax + rax]
02fb1190 mov rcx, qword ptr [rbx]
02fb1193 mov qword ptr [rbp - 0x50], rcx
02fb1197 test rcx, rcx
02fb119a je 0x2fb11aa
02fb119c movsxd rax, dword ptr [rbx + 0xc]
02fb11a0 lea rcx, [rcx + rax*8]
02fb11a4 mov qword ptr [rbp - 0x48], rcx
02fb11a8 jmp 0x2fb11ae
02fb11aa mov qword ptr [rbp - 0x48], r13
02fb11ae lea r8, [rbp - 0x50]
02fb11b2 movzx edx, dil
02fb11b6 mov rcx, r14
02fb11b9 call 0x2cd3e70
02fb11be mov dword ptr [rbx + 0xc], r13d
02fb11c2 inc edi
02fb11c4 add rbx, 0x10
02fb11c8 cmp edi, 2
02fb11cb jb 0x2fb1190
02fb11cd mov ecx, r13d
02fb11d0 mov edx, dword ptr [rsi + 0xc4]
02fb11d6 test edx, edx
02fb11d8 je 0x2fb1353
02fb11de mov r8, qword ptr [rsi + 0xc8]
02fb11e5 mov eax, ecx
02fb11e7 mov rdi, qword ptr [r8 + rax*8]
02fb11eb test rdi, rdi
02fb11ee jne 0x2fb11fb
02fb11f0 inc ecx
02fb11f2 cmp ecx, edx
02fb11f4 jb 0x2fb11e5
02fb11f6 jmp 0x2fb1353
02fb11fb xorps xmm6, xmm6
02fb11fe nop
02fb1200 lea r12, [rdi + 8]
02fb1204 movzx r14d, byte ptr [r12]
02fb1209 mov byte ptr [rbp + 0x40], r14b
02fb120d cmp dword ptr [rdi + 0x1c], r13d
02fb1211 jbe 0x2fb130f
02fb1217 lea rcx, [rsi + 0xb0]
02fb121e lea rdx, [rbp + 0x40]
02fb1222 call 0x2fb2b70
02fb1227 mov r15, rax
02fb122a mov rbx, qword ptr [rax]
02fb122d mov byte ptr [rsp + 0x28], r13b
02fb1232 movss xmm0, dword ptr [rsi + 0xac]
02fb123a movss dword ptr [rsp + 0x20], xmm0
02fb1240 mov r9, qword ptr [rsi + 0x98]
02fb1247 movzx r8d, r14b
02fb124b mov rdx, rax
02fb124e mov rcx, rsi
02fb1251 call 0x304ff30
02fb1256 mov r10, rax
02fb1259 test rax, rax
02fb125c je 0x2fb130b
02fb1262 cmp rbx, qword ptr [r15]
02fb1265 je 0x2fb1278
02fb1267 mov rcx, qword ptr [rsi + 0x70]
02fb126b movsx rdx, byte ptr [rsi + 0x84]
02fb1273 mov qword ptr [rax + rdx*8 + 0x58], rcx
02fb1278 movss xmm1, dword ptr [rsi + 0xac]
02fb1280 movsx rcx, byte ptr [rax + 0x10]
02fb1285 lea eax, [rcx - 1]
02fb1288 cmp al, 0x49
02fb128a ja 0x2fb12b8
02fb128c mov rax, rcx
02fb128f lea rcx, [rip + 0x2febf9a]
02fb1296 mov rcx, qword ptr [rcx + rax*8 - 8]
02fb129b test rcx, rcx
02fb129e je 0x2fb12b8
02fb12a0 cmp byte ptr [rcx + 0x116], r13b
02fb12a7 jne 0x2fb12b0
02fb12a9 ucomiss xmm1, xmm6
02fb12ac jp 0x2fb12b8
02fb12ae jne 0x2fb12b8
02fb12b0 movss xmm1, dword ptr [rcx + 0x118]
02fb12b8 movss xmm0, dword ptr [r10 + 0x38]
02fb12be ucomiss xmm0, xmm1
02fb12c1 jp 0x2fb12c5
02fb12c3 je 0x2fb12d0
02fb12c5 movss dword ptr [r10 + 0x38], xmm1
02fb12cb mov byte ptr [r10 + 0x40], 1
02fb12d0 mov rcx, qword ptr [rdi + 0x10]
02fb12d4 mov qword ptr [rbp - 0x50], rcx
02fb12d8 test rcx, rcx
02fb12db je 0x2fb12eb
02fb12dd movsxd rax, dword ptr [rdi + 0x1c]
02fb12e1 lea rcx, [rcx + rax*8]
02fb12e5 mov qword ptr [rbp - 0x48], rcx
02fb12e9 jmp 0x2fb12ef
02fb12eb mov qword ptr [rbp - 0x48], r13
02fb12ef mov byte ptr [rsp + 0x20], 1
02fb12f4 movzx r9d, byte ptr [rsi + 0x84]
02fb12fc mov r8b, 1
02fb12ff lea rdx, [rbp - 0x50]
02fb1303 mov rcx, r10
02fb1306 call 0x3028200

; RVA 0x172560
00172560 sub rsp, 0x38
00172564 lea rax, [rip + 0x53b69fd]
0017256b mov edx, 0x4b0
00172570 mov qword ptr [rsp + 0x20], rax
00172575 mov rax, qword ptr gs:[0x58]
0017257e mov dword ptr [rsp + 0x28], 0xf
00172586 mov rcx, qword ptr [rax]
00172589 mov eax, dword ptr [rdx + rcx]
0017258c cmp dword ptr [rip + 0x5f16826], eax
00172592 jg 0x1725d9
00172594 cmp qword ptr [rip + 0x5f16824], 0
0017259c jne 0x1725c6
0017259e mov rax, qword ptr [rip + 0x5ed9c93]
001725a5 movups xmm0, xmmword ptr [rsp + 0x20]
001725aa mov qword ptr [rip + 0x5f1681f], rax
001725b1 lea rax, [rip + 0x5f16808]
001725b8 mov qword ptr [rip + 0x5ed9c79], rax
001725bf movups xmmword ptr [rip + 0x5f167fa], xmm0
001725c6 lea rax, [rip + 0x5f1680b]
001725cd mov qword ptr [rip + 0x5e4f7dc], rax
001725d4 add rsp, 0x38
001725d8 ret

; RVA 0xf75e1f
00f75e1f lea rcx, [r14 + 0x118]
00f75e26 mov dword ptr [rbp - 0x55], 0xbf800000
00f75e2d mov byte ptr [rsp + 0x20], r15b
00f75e32 lea r9, [rbp - 0x55]
00f75e36 mov r8, qword ptr [rip + 0x504bf73]
00f75e3d mov rdx, rsi
00f75e40 call 0xf6a310

; RVA 0x302778f
0302778f mov dword ptr [rbx + 0xc8], 0xffff0000

; RVA 0x2cd3c00
02cd3c00 mov qword ptr [rsp + 0x10], rbx
02cd3c05 mov qword ptr [rsp + 0x18], rbp
02cd3c0a mov qword ptr [rsp + 0x20], rsi
02cd3c0f push rdi
02cd3c10 push r12
02cd3c12 push r13
02cd3c14 push r14
02cd3c16 push r15
02cd3c18 sub rsp, 0x40
02cd3c1c mov r13, r9
02cd3c1f mov rdi, r8
02cd3c22 movzx r12d, dl
02cd3c26 mov r15, rcx
02cd3c29 mov rax, qword ptr [rcx]
02cd3c2c lea rdx, [rsp + 0x28]
02cd3c31 call qword ptr [rax + 8]
02cd3c34 mov rbx, qword ptr [rax]
02cd3c37 movabs rax, 0x3fffff00000000
02cd3c41 test rax, rbx
02cd3c44 je 0x2cd3e45
02cd3c4a call 0x40ea530
02cd3c4f xor esi, esi
02cd3c51 mov qword ptr [rsp + 0x70], rsi
02cd3c56 lea rcx, [rax + 0xe8]
02cd3c5d lea r9, [rsp + 0x70]
02cd3c62 mov edx, 0x140
02cd3c67 lea r8d, [rsi + 0x10]
02cd3c6b call 0x4188ad0
02cd3c70 mov rbp, rax
02cd3c73 mov r14, rbx
02cd3c76 mov rax, rbx
02cd3c79 test rbp, rbp
02cd3c7c jne 0x2cd3c8e
02cd3c7e lea rcx, [rip + 0x2c3dae3]
02cd3c85 call qword ptr [rip + 0x257792d]
02cd3c8b mov rax, rbx
02cd3c8e mov qword ptr [rsp + 0x20], rbp
02cd3c93 test rbp, rbp
02cd3c96 je 0x2cd3ca5
02cd3c98 mov rcx, rbp
02cd3c9b call 0x30276d0
02cd3ca0 mov rsi, rax
02cd3ca3 jmp 0x2cd3ca8
02cd3ca5 mov r14, rax
02cd3ca8 mov qword ptr [rsp + 0x20], rsi
02cd3cad mov qword ptr [rsi], rbx
02cd3cb0 movsxd rcx, r14d
02cd3cb3 shl rcx, 4
02cd3cb7 add rcx, qword ptr [r15 + 8]
02cd3cbb mov qword ptr [rcx], rsi
02cd3cbe mov eax, dword ptr [r15 + 0x54]
02cd3cc2 mov dword ptr [rcx + 8], eax
02cd3cc5 lea rcx, [r15 + 0x48]
02cd3cc9 lea rdx, [rsp + 0x20]
02cd3cce call 0xe54230
02cd3cd3 mov qword ptr [rsp + 0x70], rsi
02cd3cd8 test rsi, rsi
02cd3cdb je 0x2cd3e47
02cd3ce1 movzx edx, r12b
02cd3ce5 mov rcx, rsi
02cd3ce8 call 0x30290f0
02cd3ced cmp qword ptr [rsi + 0x30], rdi
02cd3cf1 je 0x2cd3cfb
02cd3cf3 mov qword ptr [rsi + 0x30], rdi
02cd3cf7 mov byte ptr [rsi + 0x40], 1
02cd3cfb movzx eax, byte ptr [rsp + 0x98]
02cd3d03 cmp byte ptr [rsi + 0x3c], al
02cd3d06 je 0x2cd3d0f
02cd3d08 mov byte ptr [rsi + 0x3c], al
02cd3d0b mov byte ptr [rsi + 0x40], 1
02cd3d0f movups xmm0, xmmword ptr [r13]
02cd3d14 movups xmmword ptr [rsi + 0x18], xmm0
02cd3d18 mov byte ptr [rsi + 0x40], 1
02cd3d1c movss xmm1, dword ptr [rsp + 0x90]
02cd3d25 cmp byte ptr [rsp + 0xc0], 0
02cd3d2d jne 0x2cd3d6a
02cd3d2f movsx rcx, byte ptr [rsi + 0x10]
02cd3d34 lea eax, [rcx - 1]
02cd3d37 cmp al, 0x49
02cd3d39 ja 0x2cd3d6a
02cd3d3b mov rax, rcx
02cd3d3e lea rcx, [rip + 0x32c94eb]
02cd3d45 mov rcx, qword ptr [rcx + rax*8 - 8]
02cd3d4a test rcx, rcx
02cd3d4d je 0x2cd3d6a
02cd3d4f cmp byte ptr [rcx + 0x116], 0
02cd3d56 jne 0x2cd3d62
02cd3d58 xorps xmm0, xmm0
02cd3d5b ucomiss xmm1, xmm0
02cd3d5e jp 0x2cd3d6a
02cd3d60 jne 0x2cd3d6a
02cd3d62 movss xmm1, dword ptr [rcx + 0x118]
02cd3d6a movss xmm0, dword ptr [rsi + 0x38]
02cd3d6f ucomiss xmm0, xmm1
02cd3d72 jp 0x2cd3d76
02cd3d74 je 0x2cd3d7f
02cd3d76 movss dword ptr [rsi + 0x38], xmm1
02cd3d7b mov byte ptr [rsi + 0x40], 1
02cd3d7f movzx eax, byte ptr [rsp + 0xc8]
02cd3d87 mov byte ptr [rsi + 0x41], al
02cd3d8a lea rcx, [r15 + 0x188]
02cd3d91 lea rdx, [rsp + 0x70]
02cd3d96 call 0x57e7b0
02cd3d9b mov rdi, qword ptr [rsp + 0x70]
02cd3da0 mov word ptr [rdi + 0xc8], ax
02cd3da7 mov qword ptr [rdi + 0xd0], r15
02cd3dae mov eax, dword ptr [rsp + 0xa0]
02cd3db5 mov dword ptr [rdi + 0xe0], eax
02cd3dbb lea rcx, [rdi + 0xe8]
02cd3dc2 mov rdx, qword ptr [rsp + 0xa8]
02cd3dca call 0x2ada560
02cd3dcf movzx eax, byte ptr [rsp + 0xb0]
02cd3dd7 mov byte ptr [rdi + 0x108], al
02cd3ddd mov rax, qword ptr [rsp + 0xb8]
02cd3de5 movups xmm0, xmmword ptr [rax]
02cd3de8 movups xmmword ptr [rdi + 0x110], xmm0
02cd3def mov rax, qword ptr [rdi]
02cd3df2 mov qword ptr [rsp + 0x28], rax
02cd3df7 mov byte ptr [rsp + 0x30], 1
02cd3dfc lea rbx, [r15 + 0x2a0]
02cd3e03 mov ecx, dword ptr [rbx + 8]
02cd3e06 mov eax, dword ptr [rbx + 0xc]
02cd3e09 cmp ecx, eax
02cd3e0b jg 0x2cd3e23
02cd3e0d inc eax
02cd3e0f lea edx, [rcx + rcx]
02cd3e12 cmp edx, eax
02cd3e14 cmovl edx, eax
02cd3e17 cmp ecx, edx
02cd3e19 jge 0x2cd3e23
02cd3e1b mov rcx, rbx
02cd3e1e call 0x5c32b0
02cd3e23 movsxd rdx, dword ptr [rbx + 0xc]
02cd3e27 lea ecx, [rdx + 1]
02cd3e2a mov dword ptr [rbx + 0xc], ecx
02cd3e2d mov r8, rdx
02cd3e30 add r8, r8
02cd3e33 mov rcx, qword ptr [rbx]
02cd3e36 movups xmm0, xmmword ptr [rsp + 0x28]
02cd3e3b movups xmmword ptr [rcx + r8*8], xmm0
02cd3e40 mov rax, rdi
02cd3e43 jmp 0x2cd3e4a

; RVA 0x304ff30
0304ff30 mov qword ptr [rsp + 0x18], rbx
0304ff35 push rbp
0304ff36 push rsi
0304ff37 push rdi
0304ff38 push r14
0304ff3a push r15
0304ff3c sub rsp, 0x90
0304ff43 mov rax, qword ptr [rip + 0x2e74e16]
0304ff4a xor rax, rsp
0304ff4d mov qword ptr [rsp + 0x88], rax
0304ff55 mov rax, qword ptr [rcx + 8]
0304ff59 mov rsi, rcx
0304ff5c mov rbx, r9
0304ff5f movzx r15d, r8b
0304ff63 mov r14, rdx
0304ff66 mov rbp, qword ptr [rax + 0xa8]
0304ff6d mov rcx, rbp
0304ff70 call 0x2c57140
0304ff75 mov dil, 0xff
0304ff78 test rax, rax
0304ff7b jne 0x30500eb
0304ff81 mov rax, qword ptr [rsi]
0304ff84 lea rdx, [rsp + 0x78]
0304ff89 mov r8b, 1
0304ff8c mov rcx, rsi
0304ff8f call qword ptr [rax + 0x38]
0304ff92 movabs rax, 0xffc0000000000000
0304ff9c cmp rbx, rax
0304ff9f je 0x304ffeb
0304ffa1 mov rax, qword ptr [rip + 0x2fec3e0]
0304ffa8 mov rdx, rbx
0304ffab mov rcx, qword ptr [rax]
0304ffae call 0x2819960
0304ffb3 test rax, rax
0304ffb6 je 0x304ffca
0304ffb8 mov rdx, qword ptr [rax + 0x20]
0304ffbc mov rcx, qword ptr [rax + 0x28]
0304ffc0 call 0xaf3340
0304ffc5 movzx edi, byte ptr [rax]
0304ffc8 jmp 0x304ffeb
0304ffca mov rax, qword ptr [rip + 0x2fec3b7]
0304ffd1 mov rdx, rbx
0304ffd4 mov rcx, qword ptr [rax]
0304ffd7 call 0x281a250
0304ffdc test rax, rax
0304ffdf movzx edi, dil
0304ffe3 mov ecx, 1
0304ffe8 cmovne edi, ecx
0304ffeb movzx eax, byte ptr [rsp + 0xe8]
0304fff3 lea rdx, [rsi + 0x18]
0304fff7 movss xmm0, dword ptr [rsp + 0xe0]
03050000 lea rcx, [rsi + 0x40]
03050004 mov byte ptr [rsp + 0x58], al
03050008 lea r9, [rsp + 0x78]
0305000d movzx eax, byte ptr [rsi + 0x38]
03050011 mov r8, rbx
03050014 mov byte ptr [rsp + 0x50], 0
03050019 mov qword ptr [rsp + 0x48], rcx
0305001e mov rcx, rbp
03050021 mov byte ptr [rsp + 0x40], al
03050025 mov eax, dword ptr [rsi + 0x10]
03050028 mov qword ptr [rsp + 0x38], rdx
0305002d movzx edx, r15b
03050031 mov dword ptr [rsp + 0x30], eax
03050035 mov byte ptr [rsp + 0x28], dil
0305003a movss dword ptr [rsp + 0x20], xmm0
03050040 call 0x2cd3c00
03050045 cmp qword ptr [rsp + 0x78], 0
0305004b mov rdi, rax
0305004e mov rdx, qword ptr [rax]
03050051 mov qword ptr [r14], rdx
03050054 jne 0x30500eb
0305005a cmp qword ptr [rsp + 0x80], 0
03050063 jne 0x30500eb
03050069 mov rdx, qword ptr [rsi + 8]
0305006d mov rbx, qword ptr [rax]
03050070 mov rbp, qword ptr [rdx + 0xa8]
03050077 test rbp, rbp
0305007a je 0x30500eb
0305007c mov rax, qword ptr [rsi]
0305007f mov rcx, rsi
03050082 call qword ptr [rax + 0x30]
03050085 lea rsi, [rbp + 0x290]
0305008c mov qword ptr [rsp + 0x60], rbx
03050091 mov ecx, dword ptr [rsi + 8]
03050094 movsd xmm0, qword ptr [rax]
03050098 mov eax, dword ptr [rax + 8]
0305009b mov dword ptr [rsp + 0x70], eax
0305009f mov eax, dword ptr [rsi + 0xc]
030500a2 movsd qword ptr [rsp + 0x68], xmm0
030500a8 cmp ecx, eax
030500aa jg 0x30500c2
030500ac inc eax
030500ae lea edx, [rcx + rcx]
030500b1 cmp edx, eax
030500b3 cmovl edx, eax
030500b6 cmp ecx, edx
030500b8 jge 0x30500c2
030500ba mov rcx, rsi
030500bd call 0x5c3b90
030500c2 movsxd rcx, dword ptr [rsi + 0xc]
030500c6 movups xmm0, xmmword ptr [rsp + 0x60]
030500cb movsd xmm1, qword ptr [rsp + 0x70]
030500d1 lea eax, [rcx + 1]
030500d4 mov dword ptr [rsi + 0xc], eax
030500d7 lea rcx, [rcx + rcx*2]
030500db mov rax, qword ptr [rsi]
030500de movups xmmword ptr [rax + rcx*8], xmm0
030500e2 movsd qword ptr [rax + rcx*8 + 0x10], xmm1
030500e8 mov rax, rdi

; RVA 0x3028050
03028050 mov qword ptr [rsp + 0x10], rbx
03028055 push rbp
03028056 push rsi
03028057 push rdi
03028058 sub rsp, 0x20
0302805c mov rsi, rdx
0302805f mov rdi, rcx
03028062 call 0x40ea530
03028067 xor ebp, ebp
03028069 mov qword ptr [rsp + 0x40], rbp
0302806e lea rcx, [rax + 0xe8]
03028075 lea r9, [rsp + 0x40]
0302807a lea edx, [rbp + 0x40]
0302807d lea r8d, [rbp + 0x10]
03028081 call 0x4188ad0
03028086 mov rbx, rax
03028089 test rax, rax
0302808c jne 0x302809b
0302808e lea rcx, [rip + 0x28e96d3]
03028095 call qword ptr [rip + 0x222351d]
0302809b mov qword ptr [rsp + 0x40], rbx
030280a0 test rbx, rbx
030280a3 je 0x3028124
030280a5 mov qword ptr [rbx], rdi
030280a8 movsx r8, byte ptr [rdi + 0x10]
030280ad lea eax, [r8 - 1]
030280b1 mov rcx, rbp
030280b4 cmp al, 0x49
030280b6 ja 0x30280de
030280b8 mov edx, ebp
030280ba cmp r8b, 0x26
030280be setg dl
030280c1 test edx, edx
030280c3 je 0x30280d7
030280c5 cmp edx, 1
030280c8 jne 0x30280de
030280ca lea eax, [r8 - 0x26]
030280ce movsxd rcx, eax
030280d1 shl rcx, 0x20
030280d5 jmp 0x30280de
030280d7 mov rcx, r8
030280da shl rcx, 0x18
030280de mov qword ptr [rbx + 8], rcx

; RVA 0x3067d80
03067d80 mov qword ptr [rsp + 0x10], rbx
03067d85 mov qword ptr [rsp + 0x18], rsi
03067d8a mov qword ptr [rsp + 0x20], rdi
03067d8f push rbp
03067d90 push r12
03067d92 push r13
03067d94 push r14
03067d96 push r15
03067d98 lea rbp, [rsp - 0x40]
03067d9d sub rsp, 0x140
03067da4 mov rax, qword ptr [rip + 0x2e5cfb5]
03067dab xor rax, rsp
03067dae mov qword ptr [rbp + 0x30], rax
03067db2 mov r12, rdx
03067db5 mov r15, rcx
03067db8 mov rax, qword ptr [rcx]
03067dbb movzx r8d, word ptr [rax + 0xc8]
03067dc3 mov word ptr [rcx + 0x30], r8w
03067dc8 mov rbx, qword ptr [rcx + 0x20]
03067dcc mov eax, dword ptr [rcx + 0x2c]
03067dcf lea rdi, [rbx + rax*8]
03067dd3 cmp rdi, rbx
03067dd6 je 0x3067f48
03067ddc lea r13, [rip + 0x2e8a2b5]
03067de3 mov rax, qword ptr [r15 + 8]
03067de7 mov qword ptr [rsp + 0x60], rax
03067dec mov rdx, qword ptr [r15]
03067def mov rax, qword ptr [rdx + 0xd0]
03067df6 mov rcx, qword ptr [rax + 0x170]
03067dfd mov r14, qword ptr [rcx + 0x80]
03067e04 mov qword ptr [rsp + 0x50], r14
03067e09 mov rax, qword ptr [rdx + 0xd0]
03067e10 mov qword ptr [rsp + 0x58], rax
03067e15 movdqa xmm0, xmmword ptr [rip + 0x28b74e3]
03067e1d movdqu xmmword ptr [rbp + 0x10], xmm0
03067e22 movdqa xmm1, xmmword ptr [rip + 0x28b81e6]
03067e2a movdqu xmmword ptr [rbp + 0x20], xmm1
03067e2f movdqa xmm0, xmmword ptr [rip + 0x28b8199]
03067e37 movdqu xmmword ptr [rbp - 0x10], xmm0
03067e3c movdqa xmm1, xmmword ptr [rip + 0x28b749c]
03067e44 movdqu xmmword ptr [rbp], xmm1
03067e49 cmp byte ptr [rdx + 0x10], 0x27
03067e4d setge byte ptr [rsp + 0x40]
03067e52 xor esi, esi
03067e54 nop dword ptr [rax]
03067e58 nop dword ptr [rax + rax]
03067e60 xorps xmm0, xmm0
03067e63 xor eax, eax
03067e65 movups xmmword ptr [rbp - 0x48], xmm0
03067e69 movups xmmword ptr [rbp - 0x38], xmm0
03067e6d movups xmmword ptr [rbp - 0x28], xmm0
03067e71 mov qword ptr [rbp - 0x18], rax
03067e75 lea rax, [rsp + 0x50]
03067e7a mov qword ptr [rbp - 0x48], rax
03067e7e lea rax, [rsp + 0x58]
03067e83 mov qword ptr [rbp - 0x40], rax
03067e87 lea rax, [rsp + 0x60]
03067e8c mov qword ptr [rbp - 0x38], rax
03067e90 lea rax, [rsp + 0x40]
03067e95 mov qword ptr [rbp - 0x30], rax
03067e99 mov qword ptr [rbp - 0x28], r15
03067e9d mov qword ptr [rbp - 0x20], r12
03067ea1 mov qword ptr [rbp - 0x50], r13
03067ea5 mov ecx, dword ptr [rbp + rsi - 0x10]
03067ea9 mov eax, dword ptr [rbp + rsi + 0x10]
03067ead mov dword ptr [rsp + 0x44], eax
03067eb1 mov dword ptr [rsp + 0x48], ecx
03067eb5 mov qword ptr [rsp + 0x68], 0
03067ebe xor eax, eax
03067ec0 movups xmmword ptr [rsp + 0x70], xmm0
03067ec5 movups xmmword ptr [rbp - 0x80], xmm0
03067ec9 movups xmmword ptr [rbp - 0x70], xmm0
03067ecd mov qword ptr [rbp - 0x60], rax
03067ed1 lea r8, [rsp + 0x70]
03067ed6 lea rdx, [rbp - 0x48]
03067eda mov rcx, r13
03067edd call qword ptr [rip + 0x2e8a1bd]
03067ee3 mov qword ptr [rsp + 0x68], rax
03067ee8 lea rax, [rsp + 0x68]
03067eed mov qword ptr [rsp + 0x38], rax
03067ef2 mov byte ptr [rsp + 0x30], 1
03067ef7 mov byte ptr [rsp + 0x28], 1
03067efc xor r9d, r9d
03067eff lea r8, [rsp + 0x44]
03067f04 mov rdx, rbx
03067f07 mov rcx, r14
03067f0a call 0xe57540
03067f0f nop
03067f10 mov rcx, qword ptr [rbp - 0x50]
03067f14 test rcx, rcx
03067f17 je 0x3067f27
03067f19 mov rax, qword ptr [rcx + 0x10]
03067f1d xor r8d, r8d
03067f20 lea rdx, [rbp - 0x48]
03067f24 call rax
03067f26 nop
03067f27 add rsi, 4
03067f2b cmp rsi, 0x20
03067f2f jge 0x3067f3b
03067f31 mov r14, qword ptr [rsp + 0x50]
03067f36 jmp 0x3067e60
03067f3b add rbx, 8
03067f3f cmp rbx, rdi
03067f42 jne 0x3067de3
03067f48 mov rcx, qword ptr [rbp + 0x30]
03067f4c xor rcx, rsp
03067f4f call 0x4e65640
03067f54 lea r11, [rsp + 0x140]
03067f5c mov rbx, qword ptr [r11 + 0x38]
03067f60 mov rsi, qword ptr [r11 + 0x40]
03067f64 mov rdi, qword ptr [r11 + 0x48]
03067f68 mov rsp, r11
03067f6b pop r15
03067f6d pop r14
03067f6f pop r13
03067f71 pop r12
03067f73 pop rbp
03067f74 ret

; RVA 0x3068210
03068210 mov qword ptr [rsp + 0x10], rbp
03068215 mov qword ptr [rsp + 0x18], rsi
0306821a push rdi
0306821b sub rsp, 0x20
0306821f mov rax, qword ptr [rcx]
03068222 mov rdi, rcx
03068225 mov rsi, qword ptr [rdx]
03068228 mov rdx, rsi
0306822b mov rbp, qword ptr [rax]
0306822e mov rcx, rbp
03068231 call 0xe3df00
03068236 test al, al
03068238 je 0x30682e6
0306823e mov rax, qword ptr [rdi + 0x18]
03068242 mov rdx, rsi
03068245 mov qword ptr [rsp + 0x30], rbx
0306824a mov rcx, rbp
0306824d movzx ebx, byte ptr [rax]
03068250 lea rax, [rip + 0x2e88e99]
03068257 mov rbx, qword ptr [rax + rbx*8]
0306825b call 0xe37c10
03068260 mov rdx, qword ptr [rdi + 0x10]
03068264 mov rax, qword ptr [rax]
03068267 mov r8, qword ptr [rdx]
0306826a and rax, rbx
0306826d and r8, rbx
03068270 cmp rax, r8
03068273 jne 0x30682cf
03068275 xor r9d, r9d
03068278 mov r8, rbx
0306827b mov rdx, rsi
0306827e mov rcx, rbp
03068281 call 0xe386c0
03068286 movzx edx, ax
03068289 mov eax, 0xffff
0306828e cmp dx, ax
03068291 je 0x30682cf
03068293 mov r8, qword ptr [rdi + 0x20]
03068297 cmp dx, word ptr [r8 + 0x30]
0306829c je 0x30682cf
0306829e mov rcx, qword ptr [rdi + 8]
030682a2 mov rax, qword ptr [rcx]
030682a5 mov rcx, qword ptr [r8]
030682a8 mov rax, qword ptr [rax + 0x190]
030682af mov rdx, qword ptr [rax + rdx*8]
030682b3 movzx eax, word ptr [rdx + 0xca]
030682ba cmp word ptr [rcx + 0xca], ax
030682c1 jne 0x30682cf
030682c3 mov rcx, qword ptr [rdi + 0x28]
030682c7 mov rdx, rsi
030682ca call 0xe5af20
030682cf mov rbx, qword ptr [rsp + 0x30]
030682d4 mov al, 1
030682d6 mov rbp, qword ptr [rsp + 0x38]
030682db mov rsi, qword ptr [rsp + 0x40]
030682e0 add rsp, 0x20
030682e4 pop rdi
030682e5 ret

; RVA 0x30296e0
030296e0 push rbp
030296e2 push rsi
030296e3 push rdi
030296e4 push r12
030296e6 push r13
030296e8 push r14
030296ea push r15
030296ec sub rsp, 0x70
030296f0 mov rax, qword ptr [rip + 0x2e9b669]
030296f7 xor rax, rsp
030296fa mov qword ptr [rsp + 0x68], rax
030296ff movss xmm1, dword ptr [rcx + 0x38]
03029704 mov r14, rdx
03029707 movss xmm0, dword ptr [rdx + 0x38]
0302970c mov r15, rcx
0302970f comiss xmm0, xmm1
03029712 mov qword ptr [rsp + 0x48], rdx
03029717 mov qword ptr [rsp + 0x50], rcx
0302971c movaps xmm2, xmm1
0302971f jbe 0x3029734
03029721 ucomiss xmm1, xmm0
03029724 jp 0x3029728
03029726 je 0x3029734
03029728 movss dword ptr [rcx + 0x38], xmm0
0302972d movaps xmm2, xmm0
03029730 mov byte ptr [rcx + 0x40], 1
03029734 mov rax, qword ptr [rip + 0x2fa9095]
0302973b cmp qword ptr [rcx + 0x18], rax
0302973f jne 0x3029778
03029741 mov rax, qword ptr [rip + 0x2fa9090]
03029748 cmp qword ptr [rcx + 0x20], rax
0302974c jne 0x3029778
0302974e xorps xmm0, xmm0
03029751 lea rax, [rsp + 0x58]
03029756 comiss xmm2, xmm0
03029759 jbe 0x3029761
0302975b movups xmm0, xmmword ptr [rdx + 0x18]
0302975f jmp 0x3029768
03029761 movups xmm0, xmmword ptr [rip + 0x2fa9068]
03029768 movups xmmword ptr [rsp + 0x58], xmm0
0302976d mov byte ptr [rcx + 0x40], 1
03029771 movups xmm0, xmmword ptr [rax]
03029774 movups xmmword ptr [rcx + 0x18], xmm0
03029778 mov rax, qword ptr [rdx + 0x30]
0302977c cmp qword ptr [rcx + 0x30], rax
03029780 je 0x302978a
03029782 mov qword ptr [rcx + 0x30], rax
03029786 mov byte ptr [rcx + 0x40], 1
0302978a movzx eax, byte ptr [rdx + 0x3c]
0302978e cmp byte ptr [rcx + 0x3c], al
03029791 jge 0x302979a
03029793 mov byte ptr [rcx + 0x3c], al
03029796 mov byte ptr [rcx + 0x40], 1
0302979a mov eax, dword ptr [rdx + 0xe0]
030297a0 cmp eax, dword ptr [rcx + 0xe0]
030297a6 jbe 0x30297ae
030297a8 mov dword ptr [rcx + 0xe0], eax
030297ae mov rsi, qword ptr [rip + 0x301388b]
030297b5 lea rdi, [rdx + 0x58]
030297b9 mov r12, r15
030297bc mov qword ptr [rsp + 0xc0], rbx
030297c4 sub r12, r14
030297c7 mov ebp, 0xe
030297cc movabs r11, 0x3fffff00000000
030297d6 movabs r10, 0xdec1a551f1eddeed
030297e0 movabs r13, 0xffc0000000000000
030297ea nop word ptr [rax + rax]
030297f0 mov r8, qword ptr [rdi]
030297f3 test r11, r8
030297f6 je 0x30298d3
030297fc cmp r8d, dword ptr [rsi + 0x14]
03029800 jge 0x30298d3
03029806 mov rcx, qword ptr [rsi + 0x20]
0302980a mov rax, r8
0302980d shr rax, 0x20
03029811 mov edx, r8d
03029814 and eax, 0x3fffff
03029819 cmp eax, dword ptr [rcx + rdx*4]
0302981c jne 0x30298d3
03029822 mov rax, qword ptr [rsi + 8]
03029826 movsxd rcx, r8d
03029829 add rcx, rcx
0302982c mov r9, qword ptr [rax + rcx*8]
03029830 test r9, r9
03029833 je 0x30298d3
03029839 cmp r9, r10
0302983c je 0x30298d3
03029842 mov r8, qword ptr [r12 + rdi]
03029846 test r11, r8
03029849 je 0x302988b
0302984b cmp r8d, dword ptr [rsi + 0x14]
0302984f jge 0x302988b
03029851 mov rcx, qword ptr [rsi + 0x20]
03029855 mov rax, r8
03029858 shr rax, 0x20
0302985c mov edx, r8d
0302985f and eax, 0x3fffff
03029864 cmp eax, dword ptr [rcx + rdx*4]
03029867 jne 0x302988b
03029869 mov rax, qword ptr [rsi + 8]
0302986d movsxd rcx, r8d
03029870 add rcx, rcx
03029873 mov rcx, qword ptr [rax + rcx*8]
03029877 test rcx, rcx
0302987a je 0x302988b
0302987c cmp rcx, r10
0302987f je 0x302988b
03029881 mov rdx, r9
03029884 call 0x2fb1b80
03029889 jmp 0x30298ba
0302988b mov rax, r13
0302988e lea rcx, [r9 + 0xb0]
03029895 mov qword ptr [r12 + rdi], rax
03029899 lea rdx, [rsp + 0x20]
0302989e mov rax, qword ptr [r9 + 0x70]
030298a2 mov qword ptr [r12 + rdi], rax
030298a6 movzx eax, byte ptr [r15 + 0x10]
030298ab mov rbx, qword ptr [r15]
030298ae mov byte ptr [rsp + 0x20], al
030298b2 call 0x2fb2b70
030298b7 mov qword ptr [rax], rbx
030298ba mov qword ptr [rdi], r13
030298bd movabs r10, 0xdec1a551f1eddeed
030298c7 movabs r11, 0x3fffff00000000
030298d1 jmp 0x30298d9
030298d3 mov rax, r13
030298d6 mov qword ptr [rdi], rax
030298d9 add rdi, 8
030298dd sub rbp, 1
030298e1 jne 0x30297f0
030298e7 mov rax, qword ptr [r15 + 0xd0]
030298ee cmp byte ptr [r15 + 0x10], 0x27
030298f3 mov dword ptr [rsp + 0x34], 0xffffffff
030298fb setge byte ptr [rsp + 0x20]
03029900 mov rcx, qword ptr [rax + 0x170]
03029907 mov rax, qword ptr [rcx + 0x80]
0302990e xor ecx, ecx
03029910 mov qword ptr [rsp + 0x40], rax
03029915 movzx eax, word ptr [r15 + 0xc8]
0302991d mov word ptr [rsp + 0x28], ax
03029922 mov dword ptr [rsp + 0x30], ecx
03029926 cmp dword ptr [r14 + 0x13c], ecx
0302992d jbe 0x3029aec
03029933 nop dword ptr [rax]
03029937 nop word ptr [rax + rax]
03029940 mov rax, qword ptr [r14 + 0x130]
03029947 mov r13, qword ptr [rax]
0302994a mov qword ptr [rsp + 0x58], r13
0302994f mov rbx, qword ptr [r13 + 0x10]
03029953 mov edx, dword ptr [r13 + 0x38]
03029957 mov eax, dword ptr [r13 + 0x1c]
0302995b movzx ebp, word ptr [r13 + 0x34]
03029960 movzx r12d, word ptr [r13 + 0x36]
03029965 mov word ptr [rsp + 0x30], bp
0302996a lea rdi, [rbx + rax*8]
0302996e mov word ptr [rsp + 0x32], r12w
03029974 mov dword ptr [rsp + 0x38], edx
03029978 mov dword ptr [rsp + 0x34], edx
0302997c cmp rbx, rdi
0302997f je 0x30299c1
03029981 movzx r14d, byte ptr [rsp + 0x20]
03029987 mov r15, qword ptr [rsp + 0x40]
0302998c movzx r13d, word ptr [rsp + 0x28]
03029992 movzx r9d, r13w
03029996 movzx r8d, r14b
0302999a mov rdx, rbx
0302999d mov rcx, r15
030299a0 call 0xe383f0
030299a5 add rbx, 8
030299a9 cmp rbx, rdi
030299ac jne 0x3029992
030299ae mov r14, qword ptr [rsp + 0x48]
030299b3 mov r15, qword ptr [rsp + 0x50]
030299b8 mov r13, qword ptr [rsp + 0x58]
030299bd mov edx, dword ptr [rsp + 0x38]
030299c1 mov rax, qword ptr [r15 + 0x130]
030299c8 mov ecx, dword ptr [r15 + 0x13c]
030299cf lea rcx, [rax + rcx*8]
030299d3 cmp rcx, rax
030299d6 je 0x3029a02
030299d8 nop dword ptr [rax + rax]
030299e0 mov rsi, qword ptr [rax]
030299e3 cmp word ptr [rsi + 0x34], bp
030299e7 jne 0x30299f9
030299e9 cmp word ptr [rsi + 0x36], r12w
030299ee jne 0x30299f9
030299f0 cmp dword ptr [rsi + 0x38], edx
030299f3 je 0x3029b11
030299f9 add rax, 8
030299fd cmp rcx, rax
03029a00 jne 0x30299e0
03029a02 lea rdx, [rsp + 0x30]
03029a07 mov rcx, r15
03029a0a call 0x3028050
03029a0f mov edx, dword ptr [r13 + 0x1c]
03029a13 xor r12d, r12d
03029a16 mov rsi, rax
03029a19 mov dword ptr [rax + 0x2c], r12d
03029a1d lea rcx, [rax + 0x20]
03029a21 mov r8d, dword ptr [rcx + 8]
03029a25 mov eax, 0x400
03029a2a cmp edx, eax
03029a2c cmovg edx, eax
03029a2f movsxd rbx, edx
03029a32 cmp rbx, r8
03029a35 jbe 0x3029a3f
03029a37 mov rdx, rbx
03029a3a call 0x1112f00
03029a3f mov eax, dword ptr [rsi + 0x18]
03029a42 lea rcx, [rsi + 0x10]
03029a46 cmp rbx, rax
03029a49 jbe 0x3029a53
03029a4b mov rdx, rbx
03029a4e call 0x1112f00
03029a53 mov rbx, qword ptr [r13 + 0x10]
03029a57 mov eax, dword ptr [r13 + 0x1c]
03029a5b lea rdi, [rbx + rax*8]
03029a5f cmp rbx, rdi
03029a62 je 0x3029a8a
03029a64 mov rdx, rbx
03029a67 lea rcx, [rsi + 0x10]
03029a6b call 0x1b9efe0
03029a70 mov r9b, 1
03029a73 xor r8d, r8d
03029a76 mov rdx, rbx
03029a79 mov rcx, rsi
03029a7c call 0x3067af0
03029a81 add rbx, 8
03029a85 cmp rbx, rdi
03029a88 jne 0x3029a64
03029a8a mov dword ptr [r13 + 0x1c], r12d
03029a8e mov rax, qword ptr [r14 + 0x130]
03029a95 mov rcx, qword ptr [rax]
03029a98 test rcx, rcx
03029a9b je 0x3029aa2
03029a9d call 0x3027a40
03029aa2 mov eax, dword ptr [r14 + 0x13c]
03029aa9 sub eax, 1
03029aac mov dword ptr [r14 + 0x13c], eax
03029ab3 je 0x3029acc
03029ab5 mov r8, qword ptr [r14 + 0x130]
03029abc mov edx, eax
03029abe mov rax, qword ptr [r8 + rax*8]
03029ac2 mov rcx, qword ptr [r8]
03029ac5 mov qword ptr [r8], rax
03029ac8 mov qword ptr [r8 + rdx*8], rcx
03029acc mov ecx, dword ptr [r14 + 0x13c]
03029ad3 mov rax, qword ptr [r14 + 0x130]
03029ada mov qword ptr [rax + rcx*8], r12
03029ade cmp dword ptr [r14 + 0x13c], 0
03029ae6 ja 0x3029940
03029aec mov rbx, qword ptr [rsp + 0xc0]
03029af4 mov rcx, qword ptr [rsp + 0x68]
03029af9 xor rcx, rsp
03029afc call 0x4e65640
03029b01 add rsp, 0x70
03029b05 pop r15
03029b07 pop r14
03029b09 pop r13
03029b0b pop r12
03029b0d pop rdi
03029b0e pop rsi
03029b0f pop rbp
03029b10 ret
03029b11 xor r12d, r12d
03029b14 jmp 0x3029a53
03029b19 int3
03029b1a int3
03029b1b int3
03029b1c int3
03029b1d int3
03029b1e int3
03029b1f int3
03029b20 push rbx
03029b22 push rbp
03029b23 push rsi
03029b24 push rdi
03029b25 push r14
03029b27 sub rsp, 0x50
03029b2b mov ebp, dword ptr [rcx + 0x13c]
03029b31 xor r14d, r14d
03029b34 mov dword ptr [rcx + 0x54], r14d
03029b38 mov rdi, rcx
03029b3b mov ebx, r14d
03029b3e test rbp, rbp
03029b41 je 0x3029b6c
03029b43 nop dword ptr [rax]
03029b47 nop word ptr [rax + rax]
03029b50 mov rcx, qword ptr [rdi + 0x130]
03029b57 lea rdx, [rdi + 0x48]
03029b5b mov rcx, qword ptr [rcx + rbx*8]
03029b5f call 0x3067d80
03029b64 inc rbx
03029b67 cmp rbx, rbp
03029b6a jb 0x3029b50
03029b6c cmp dword ptr [rdi + 0x54], r14d
03029b70 jle 0x3029cef
03029b76 mov ebx, dword ptr [rdi + 0x54]
03029b79 sub ebx, 1
03029b7c mov qword ptr [rsp + 0x90], r13
03029b84 mov r13, qword ptr [rdi + 0xd0]
03029b8b movaps xmmword ptr [rsp + 0x30], xmm7
03029b90 movss xmm7, dword ptr [rdi + 0x38]
03029b95 mov rax, qword ptr [r13 + 0x170]
03029b9c mov rax, qword ptr [rax + 0x80]
03029ba3 mov qword ptr [rsp + 0x80], rax
03029bab js 0x3029ca8
03029bb1 cmp byte ptr [rdi + 0x10], 0x27
03029bb5 mov ecx, 8
03029bba mov qword ptr [rsp + 0x88], r12
03029bc2 mov r12, r14
03029bc5 cmovge r12, rcx
03029bc9 mov qword ptr [rsp + 0x98], r15
03029bd1 movsxd rbp, ebx
03029bd4 lea rcx, [rip + 0x2ec7515]
03029bdb movaps xmmword ptr [rsp + 0x40], xmm6
03029be0 add r12, rcx
03029be3 xorps xmm6, xmm6
03029be6 lea r15, [rbp*8]
03029bee nop
03029bf0 mov r14, qword ptr [rdi + 0x48]
03029bf4 xor r9d, r9d
03029bf7 mov r8, qword ptr [r12]
03029bfb mov rcx, rax
03029bfe lea rdx, [r14 + rbp*8]
03029c02 call 0xe386c0
03029c07 movsxd rdx, dword ptr [rdi + 0x54]
03029c0b lea ecx, [rdx - 1]
03029c0e mov dword ptr [rdi + 0x54], ecx
03029c11 cmp ebx, ecx
03029c13 je 0x3029c31
03029c15 mov ecx, dword ptr [r14 + rdx*8 - 8]
03029c1a mov dword ptr [r15 + r14], ecx
03029c1e mov ecx, dword ptr [r14 + rdx*8 - 4]
03029c23 mov dword ptr [r15 + r14 + 4], ecx
03029c28 mov dword ptr [r14 + rdx*8 - 4], 0xffffffff
03029c31 cmp ax, word ptr [rdi + 0xc8]
03029c38 je 0x3029c78
03029c3a mov ecx, 0xffff
03029c3f cmp ax, cx
03029c42 je 0x3029c78
03029c44 movzx ecx, ax
03029c47 mov rax, qword ptr [r13 + 0x190]
03029c4e mov rdx, qword ptr [rax + rcx*8]
03029c52 test rdx, rdx
03029c55 je 0x3029c78
03029c57 movss xmm0, dword ptr [rdx + 0x38]
03029c5c comiss xmm0, xmm6
03029c5f jbe 0x3029c66
03029c61 comiss xmm7, xmm6
03029c64 ja 0x3029c70
03029c66 comiss xmm6, xmm0
03029c69 jbe 0x3029c78
03029c6b comiss xmm6, xmm7
03029c6e jbe 0x3029c78
03029c70 mov rcx, rdi
03029c73 call 0x30296e0
03029c78 mov rax, qword ptr [rsp + 0x80]
03029c80 dec rbp
03029c83 sub r15, 8
03029c87 sub ebx, 1
03029c8a jns 0x3029bf0
03029c90 movaps xmm6, xmmword ptr [rsp + 0x40]
03029c95 xor r14d, r14d
03029c98 mov r15, qword ptr [rsp + 0x98]
03029ca0 mov r12, qword ptr [rsp + 0x88]
03029ca8 movsxd rax, dword ptr [rdi + 0x54]
03029cac movaps xmm7, xmmword ptr [rsp + 0x30]
03029cb1 mov r13, qword ptr [rsp + 0x90]
03029cb9 test eax, eax
03029cbb jle 0x3029ceb
03029cbd mov rcx, qword ptr [rdi + 0x48]
03029cc1 mov qword ptr [rsp + 0x20], rcx
03029cc6 test rcx, rcx
03029cc9 je 0x3029cd6
03029ccb lea rcx, [rcx + rax*8]
03029ccf mov qword ptr [rsp + 0x28], rcx
03029cd4 jmp 0x3029cdb
03029cd6 mov qword ptr [rsp + 0x28], r14
03029cdb xor r8d, r8d
03029cde lea rdx, [rsp + 0x20]
03029ce3 mov rcx, rdi
03029ce6 call 0x3028500
03029ceb mov dword ptr [rdi + 0x54], r14d
03029cef add rsp, 0x50
03029cf3 pop r14
03029cf5 pop rdi
03029cf6 pop rsi
03029cf7 pop rbp
03029cf8 pop rbx
03029cf9 ret

; RVA 0xe383f0
00e383f0 push rbx
00e383f2 push rdi
00e383f3 sub rsp, 0x38
00e383f7 movzx ebx, r9w
00e383fb mov r10, rdx
00e383fe mov r9d, dword ptr [rdx + 4]
00e38402 mov rdi, rcx
00e38405 cmp r9d, -1
00e38409 je 0xe386b0
00e3840f mov eax, dword ptr [rcx + 0x6c]
00e38412 test eax, eax
00e38414 je 0xe386b0
00e3841a mov ecx, eax
00e3841c xor edx, edx
00e3841e mov eax, r9d
00e38421 div rcx
00e38424 mov rax, qword ptr [rdi + 0x70]
00e38428 mov ecx, edx
00e3842a mov rdx, qword ptr [rax + rcx*8]
00e3842e test rdx, rdx
00e38431 je 0xe386b0
00e38437 cmp r9d, dword ptr [rdx + 8]
00e3843b je 0xe3844c
00e3843d mov rdx, qword ptr [rdx]
00e38440 test rdx, rdx
00e38443 jne 0xe38437
00e38445 add rsp, 0x38
00e38449 pop rdi
00e3844a pop rbx
00e3844b ret
00e3844c mov rdx, qword ptr [rdx + 0x10]
00e38450 test rdx, rdx
00e38453 je 0xe386b0
00e38459 mov rdx, qword ptr [rdx + 0x30]
00e3845d movsx eax, word ptr [r10]
00e38461 movsx ecx, word ptr [r10 + 2]
00e38466 mov qword ptr [rsp + 0x60], rsi
00e3846b imul ecx, dword ptr [rdx + 8]
00e3846f mov qword ptr [rsp + 0x30], r12
00e38474 mov r12d, 0xffff
00e3847a add ecx, eax
00e3847c movsxd rsi, ecx
00e3847f shl rsi, 4
00e38483 add rsi, qword ptr [rdx + 0x10]
00e38487 movzx eax, word ptr [rsi + 0xe]
00e3848b cmp ax, r12w
00e3848f jne 0xe384b7
00e38491 cmp bx, r12w
00e38495 je 0xe386a6
00e3849b mov r12, qword ptr [rsp + 0x30]
00e384a0 add bx, bx
00e384a3 or bx, 1
00e384a7 mov word ptr [rsi + 0xe], bx
00e384ab mov rsi, qword ptr [rsp + 0x60]
00e384b0 add rsp, 0x38
00e384b4 pop rdi
00e384b5 pop rbx
00e384b6 ret
00e384b7 mov qword ptr [rsp + 0x50], rbp
00e384bc movzx ebp, ax
00e384bf shr bp, 1
00e384c2 mov qword ptr [rsp + 0x28], r14
00e384c7 mov qword ptr [rsp + 0x20], r15
00e384cc test al, 1
00e384ce je 0xe38558
00e384d4 cmp bp, bx
00e384d7 je 0xe38697
00e384dd mov rax, qword ptr [rsi]
00e384e0 lea r14, [rip + 0x50b8c09]
00e384e7 movzx r15d, r8b
00e384eb movabs rcx, 0xffff000000
00e384f5 mov r14, qword ptr [r14 + r15*8]
00e384f9 not r14
00e384fc and rax, r14
00e384ff test rcx, rax
00e38502 je 0xe3867f
00e38508 cmp bx, r12w
00e3850c je 0xe38697
00e38512 lea r8, [rsp + 0x58]
00e38517 mov rdx, r10
00e3851a mov rcx, rdi
00e3851d call 0xe38800
00e38522 movabs rdx, 0xff00000000
00e3852c mov word ptr [rax + r15*2], bx
00e38531 mov rcx, qword ptr [rsi]
00e38534 and rcx, r14
00e38537 and rcx, rdx
00e3853a neg rcx
00e3853d sbb rcx, rcx
00e38540 and ecx, 2
00e38543 mov word ptr [rcx + rax], bp
00e38547 movzx eax, word ptr [rsp + 0x58]
00e3854c add ax, ax
00e3854f mov word ptr [rsi + 0xe], ax
00e38553 jmp 0xe38697
00e38558 mov rax, qword ptr [rdi + 0x30]
00e3855c movzx r15d, bp
00e38560 mov r14, qword ptr [rax + r15*8]
00e38564 movzx eax, r8b
00e38568 mov word ptr [r14 + rax*2], bx
00e3856d cmp bx, r12w
00e38571 jne 0xe38697
00e38577 movzx r8d, word ptr [r14]
00e3857b xor eax, eax
00e3857d movzx ebx, word ptr [r14 + 2]
00e38582 cmp r8w, r12w
00e38586 setne al
00e38589 cmp bx, r12w
00e3858d lea rcx, [rax + 1]
00e38591 cmove rcx, rax
00e38595 cmp r8w, r12w
00e38599 cmove r8w, r12w
00e3859e cmp bx, r12w
00e385a2 cmove bx, r8w
00e385a7 cmp rcx, 1
00e385ab ja 0xe38697
00e385b1 test r14, r14
00e385b4 je 0xe385ca
00e385b6 call 0x40ea530
00e385bb mov rdx, r14
00e385be mov rcx, rax
00e385c1 call 0x41705c0
00e385c6 lock dec dword ptr [rdi + 0x40]
00e385ca mov eax, dword ptr [rdi + 0x3c]
00e385cd sub eax, 1
00e385d0 mov dword ptr [rdi + 0x3c], eax
00e385d3 je 0xe385f5
00e385d5 mov ecx, eax
00e385d7 cmp r15, rcx
00e385da je 0xe385f5
00e385dc mov rax, qword ptr [rdi + 0x30]
00e385e0 mov rdx, qword ptr [rax + r15*8]
00e385e4 lea r8, [rax + rcx*8]
00e385e8 lea rcx, [rax + r15*8]
00e385ec mov rax, qword ptr [r8]
00e385ef mov qword ptr [rcx], rax
00e385f2 mov qword ptr [r8], rdx
00e385f5 mov rax, qword ptr [rdi + 0x30]
00e385f9 mov ecx, dword ptr [rdi + 0x3c]
00e385fc mov qword ptr [rax + rcx*8], 0
00e38604 movzx eax, bp
00e38607 cmp eax, dword ptr [rdi + 0x3c]
00e3860a jae 0xe3867f
00e3860c mov rax, qword ptr [rdi + 0x30]
00e38610 mov r9, qword ptr [rax + r15*8]
00e38614 mov r8d, dword ptr [r9 + 8]
00e38618 cmp r8d, -1
00e3861c je 0xe3867f
00e3861e mov ecx, dword ptr [rdi + 0x6c]
00e38621 test ecx, ecx
00e38623 je 0xe3867f
00e38625 xor edx, edx
00e38627 mov eax, r8d
00e3862a div rcx
00e3862d mov rax, qword ptr [rdi + 0x70]
00e38631 mov ecx, edx
00e38633 mov rdx, qword ptr [rax + rcx*8]
00e38637 test rdx, rdx
00e3863a je 0xe3867f
00e3863c nop dword ptr [rax]
00e38640 cmp r8d, dword ptr [rdx + 8]
00e38644 je 0xe38650
00e38646 mov rdx, qword ptr [rdx]
00e38649 test rdx, rdx
00e3864c jne 0xe38640
00e3864e jmp 0xe3867f
00e38650 mov rdx, qword ptr [rdx + 0x10]
00e38654 test rdx, rdx
00e38657 je 0xe3867f
00e38659 mov rdx, qword ptr [rdx + 0x30]
00e3865d add bp, bp
00e38660 movsx ecx, word ptr [r9 + 6]
00e38665 movsx eax, word ptr [r9 + 4]
00e3866a imul ecx, dword ptr [rdx + 8]
00e3866e add ecx, eax
00e38670 mov rax, qword ptr [rdx + 0x10]
00e38674 movsxd rcx, ecx
00e38677 add rcx, rcx
00e3867a mov word ptr [rax + rcx*8 + 0xe], bp
00e3867f cmp bx, r12w
00e38683 je 0xe38692
00e38685 add bx, bx
00e38688 or bx, 1
00e3868c mov word ptr [rsi + 0xe], bx
00e38690 jmp 0xe38697
00e38692 mov word ptr [rsi + 0xe], r12w
00e38697 mov r14, qword ptr [rsp + 0x28]
00e3869c mov rbp, qword ptr [rsp + 0x50]
00e386a1 mov r15, qword ptr [rsp + 0x20]
00e386a6 mov rsi, qword ptr [rsp + 0x60]
00e386ab mov r12, qword ptr [rsp + 0x30]
00e386b0 add rsp, 0x38
00e386b4 pop rdi
00e386b5 pop rbx
00e386b6 ret
00e386b7 int3
00e386b8 int3
00e386b9 int3
00e386ba int3
00e386bb int3
00e386bc int3
00e386bd int3
00e386be int3
00e386bf int3
00e386c0 mov qword ptr [rsp + 8], rbx
00e386c5 mov qword ptr [rsp + 0x10], rsi
00e386ca mov qword ptr [rsp + 0x18], rdi
00e386cf mov r10d, dword ptr [rdx + 4]
00e386d3 movzx esi, r9b
00e386d7 mov rbx, rdx
00e386da mov rdi, rcx
00e386dd mov r11d, 0xffff
00e386e3 cmp r10d, -1
00e386e7 je 0xe3871e
00e386e9 mov eax, dword ptr [rcx + 0x6c]
00e386ec test eax, eax
00e386ee je 0xe3871e
00e386f0 mov r9d, eax
00e386f3 xor edx, edx
00e386f5 mov eax, r10d
00e386f8 div r9
00e386fb mov rax, qword ptr [rdi + 0x70]
00e386ff mov ecx, edx
00e38701 mov rdx, qword ptr [rax + rcx*8]
00e38705 test rdx, rdx
00e38708 je 0xe3871e
00e3870a nop word ptr [rax + rax]
00e38710 cmp r10d, dword ptr [rdx + 8]
00e38714 je 0xe38732
00e38716 mov rdx, qword ptr [rdx]
00e38719 test rdx, rdx
00e3871c jne 0xe38710
00e3871e movzx eax, r11w
00e38722 mov rbx, qword ptr [rsp + 8]
00e38727 mov rsi, qword ptr [rsp + 0x10]
00e3872c mov rdi, qword ptr [rsp + 0x18]
00e38731 ret
00e38732 mov rcx, qword ptr [rdx + 0x10]
00e38736 test rcx, rcx
00e38739 je 0xe3871e
00e3873b movsx eax, word ptr [rbx]
00e3873e test ax, ax
00e38741 js 0xe3871e
00e38743 movsx edx, word ptr [rbx + 2]
00e38747 test dx, dx
00e3874a js 0xe3871e
00e3874c mov r9d, eax
00e3874f cmp eax, dword ptr [rcx + 0x18]
00e38752 jge 0xe3871e
00e38754 cmp edx, dword ptr [rcx + 0x1c]
00e38757 jge 0xe3871e
00e38759 mov rcx, qword ptr [rcx + 0x30]
00e3875d movsx eax, word ptr [rbx + 2]
00e38761 imul eax, dword ptr [rcx + 8]
00e38765 add eax, r9d
00e38768 movsxd rdx, eax
00e3876b shl rdx, 4
00e3876f add rdx, qword ptr [rcx + 0x10]
00e38773 test sil, sil
00e38776 je 0xe3878c
00e38778 mov eax, 0xff000000
00e3877d test rax, r8
00e38780 je 0xe3878c
00e38782 mov eax, dword ptr [rdx]
00e38784 shr rax, 0x11
00e38788 test al, 1
00e3878a jne 0xe3871e
00e3878c movzx eax, word ptr [rdx + 0xe]
00e38790 cmp ax, r11w
00e38794 je 0xe3871e
00e38796 test al, 1
00e38798 je 0xe387b9
00e3879a shr ax, 1
00e3879d test qword ptr [rdx], r8
00e387a0 cmovne r11w, ax
00e387a5 movzx eax, r11w
00e387a9 mov rbx, qword ptr [rsp + 8]
00e387ae mov rsi, qword ptr [rsp + 0x10]
00e387b3 mov rdi, qword ptr [rsp + 0x18]
00e387b8 ret
00e387b9 mov rbx, qword ptr [rsp + 8]
00e387be mov rdx, rax
00e387c1 mov rax, qword ptr [rdi + 0x30]
00e387c5 movabs rcx, 0x800000ff00000000
00e387cf mov rsi, qword ptr [rsp + 0x10]
00e387d4 and r8, rcx
00e387d7 mov rdi, qword ptr [rsp + 0x18]
00e387dc shr rdx, 1
00e387df neg r8
00e387e2 sbb rcx, rcx
00e387e5 mov rax, qword ptr [rax + rdx*8]
00e387e9 and ecx, 2
00e387ec movzx eax, word ptr [rcx + rax]
00e387f0 ret

; RVA 0xe37c10
00e37c10 mov r9d, dword ptr [rdx + 4]
00e37c14 mov r10, rdx
00e37c17 mov r11, rcx
00e37c1a cmp r9d, -1
00e37c1e je 0xe37c4f
00e37c20 mov eax, dword ptr [rcx + 0x6c]
00e37c23 test eax, eax
00e37c25 je 0xe37c4f
00e37c27 mov r8d, eax
00e37c2a xor edx, edx
00e37c2c mov eax, r9d
00e37c2f div r8
00e37c32 mov rax, qword ptr [r11 + 0x70]
00e37c36 mov ecx, edx
00e37c38 mov rax, qword ptr [rax + rcx*8]
00e37c3c test rax, rax
00e37c3f je 0xe37c4f
00e37c41 cmp r9d, dword ptr [rax + 8]
00e37c45 je 0xe37c52
00e37c47 mov rax, qword ptr [rax]
00e37c4a test rax, rax
00e37c4d jne 0xe37c41
00e37c4f xor eax, eax
00e37c51 ret
00e37c52 mov rdx, qword ptr [rax + 0x10]
00e37c56 test rdx, rdx
00e37c59 je 0xe37c4f
00e37c5b mov rdx, qword ptr [rdx + 0x30]
00e37c5f movsx eax, word ptr [r10]
00e37c63 movsx ecx, word ptr [r10 + 2]
00e37c68 imul ecx, dword ptr [rdx + 8]
00e37c6c add eax, ecx
00e37c6e cdqe
00e37c70 shl rax, 4
00e37c74 add rax, qword ptr [rdx + 0x10]
00e37c78 ret

; RVA 0x2fb19e0
02fb19e0 mov qword ptr [rsp + 0x10], rbx
02fb19e5 mov qword ptr [rsp + 0x18], rbp
02fb19ea mov qword ptr [rsp + 0x20], rsi
02fb19ef push rdi
02fb19f0 sub rsp, 0x30
02fb19f4 movsx ebx, dl
02fb19f7 mov rdi, rcx
02fb19fa mov byte ptr [rcx + 0x84], bl
02fb1a00 mov byte ptr [rcx + 0x85], r9b
02fb1a07 mov byte ptr [rcx + 0x86], r8b
02fb1a0e mov byte ptr [rcx + 0x8c], 0
02fb1a15 mov rcx, qword ptr [rcx + 0x90]
02fb1a1c test rcx, rcx
02fb1a1f je 0x2fb1a2b
02fb1a21 mov rax, qword ptr [rcx]
02fb1a24 mov edx, 1
02fb1a29 call qword ptr [rax]
02fb1a2b mov esi, ebx
02fb1a2d mov ecx, ebx
02fb1a2f sub ecx, 9
02fb1a32 je 0x2fb1a4a
02fb1a34 sub ecx, 1
02fb1a37 je 0x2fb1a4a
02fb1a39 cmp ecx, 1
02fb1a3c je 0x2fb1a4a
02fb1a3e xor ecx, ecx
02fb1a40 call 0x3050170
02fb1a45 mov rbx, rax
02fb1a48 jmp 0x2fb1abd
02fb1a4a call 0x40ea530
02fb1a4f xor ebp, ebp
02fb1a51 mov qword ptr [rsp + 0x40], rbp
02fb1a56 lea rcx, [rax + 0xe8]
02fb1a5d lea r9, [rsp + 0x40]
02fb1a62 lea edx, [rbp + 0x30]
02fb1a65 lea r8d, [rbp + 0x10]
02fb1a69 call 0x4188ad0
02fb1a6e mov rbx, rax
02fb1a71 test rax, rax
02fb1a74 jne 0x2fb1a83
02fb1a76 lea rcx, [rip + 0x295fceb]
02fb1a7d call qword ptr [rip + 0x2299b35]
02fb1a83 mov qword ptr [rsp + 0x40], rbx
02fb1a88 test rbx, rbx
02fb1a8b je 0x2fb1aba
02fb1a8d mov qword ptr [rbx + 8], rbp
02fb1a91 mov word ptr [rbx + 0x10], 0x200
02fb1a97 mov qword ptr [rbx + 0x18], rbp
02fb1a9b lea rax, [rip + 0x2838d36]
02fb1aa2 mov qword ptr [rbx], rax
02fb1aa5 lea rax, [rbx + 0x20]
02fb1aa9 mov qword ptr [rsp + 0x20], rax
02fb1aae mov qword ptr [rax], rbp
02fb1ab1 mov qword ptr [rax + 8], rbp
02fb1ab5 mov dword ptr [rax + 0xc], ebp
02fb1ab8 jmp 0x2fb1abd
02fb1aba mov rbx, rbp
02fb1abd mov qword ptr [rdi + 0x90], rbx
02fb1ac4 movzx ecx, byte ptr [rdi + 0x86]
02fb1acb movzx eax, byte ptr [rdi + 0x84]
02fb1ad2 mov byte ptr [rbx + 0x10], al
02fb1ad5 mov byte ptr [rbx + 0x11], cl
02fb1ad8 lea rdx, [rip - 0x2fb1adf]
02fb1adf mov rax, qword ptr [rdx + rcx*8 + 0x5ef10f0]
02fb1ae7 mov qword ptr [rbx + 0x18], rax
02fb1aeb dec esi
02fb1aed cmp esi, 0xc
02fb1af0 ja 0x2fb1b25
02fb1af2 movsxd rax, esi
02fb1af5 mov ecx, dword ptr [rdx + rax*4 + 0x2fb1b44]
02fb1afc add rcx, rdx
02fb1aff jmp rcx
02fb1b01 mov dword ptr [rdi + 0x88], 0x44480000
02fb1b0b jmp 0x2fb1b2c
02fb1b0d mov dword ptr [rdi + 0x88], 0x43c80000
02fb1b17 jmp 0x2fb1b2c
02fb1b19 mov dword ptr [rdi + 0x88], 0x43480000
02fb1b23 jmp 0x2fb1b2c
02fb1b25 mov byte ptr [rdi + 0x8c], 1
02fb1b2c mov rbx, qword ptr [rsp + 0x48]
02fb1b31 mov rbp, qword ptr [rsp + 0x50]
02fb1b36 mov rsi, qword ptr [rsp + 0x58]
02fb1b3b add rsp, 0x30
02fb1b3f pop rdi
02fb1b40 ret

; RVA 0x30503e0
030503e0 mov qword ptr [rsp + 8], rbx
030503e5 mov qword ptr [rsp + 0x10], rsi
030503ea push rdi
030503eb sub rsp, 0x20
030503ef mov rsi, qword ptr [rcx + 8]
030503f3 mov rbx, rcx
030503f6 mov rcx, rsi
030503f9 mov rdi, rdx
030503fc call 0xe3df00
03050401 test al, al
03050403 je 0x305051a
03050409 movsx r9, byte ptr [rbx + 0x10]
0305040e test r9b, r9b
03050411 je 0x3050508
03050417 mov r8d, dword ptr [rdi + 4]
0305041b cmp r8d, -1
0305041f je 0x305044f
03050421 mov eax, dword ptr [rsi + 0x6c]
03050424 test eax, eax
03050426 je 0x305044f
03050428 mov ecx, eax
0305042a xor edx, edx
0305042c mov eax, r8d
0305042f div rcx
03050432 mov rax, qword ptr [rsi + 0x70]
03050436 mov ecx, edx
03050438 mov rdx, qword ptr [rax + rcx*8]
0305043c test rdx, rdx
0305043f je 0x305044f
03050441 cmp r8d, dword ptr [rdx + 8]
03050445 je 0x3050482
03050447 mov rdx, qword ptr [rdx]
0305044a test rdx, rdx
0305044d jne 0x3050441
0305044f xor eax, eax
03050451 and rax, qword ptr [rbx + 0x18]
03050455 movzx edx, byte ptr [rbx + 0x11]
03050459 test edx, edx
0305045b je 0x30504ac
0305045d cmp edx, 1
03050460 jne 0x30504ef
03050466 mov r8, rax
03050469 movabs rcx, 0xff00000000
03050473 and r8, rcx
03050476 je 0x30504ef
03050478 shr r8, 0x20
0305047c add r8b, 0x26
03050480 jmp 0x30504bd
03050482 mov rdx, qword ptr [rdx + 0x10]
03050486 test rdx, rdx
03050489 je 0x305044f
0305048b mov rdx, qword ptr [rdx + 0x30]
0305048f movsx ecx, word ptr [rdi + 2]
03050493 movsx eax, word ptr [rdi]
03050496 imul ecx, dword ptr [rdx + 8]
0305049a add ecx, eax
0305049c mov rax, qword ptr [rdx + 0x10]
030504a0 movsxd rcx, ecx
030504a3 add rcx, rcx
030504a6 mov rax, qword ptr [rax + rcx*8]
030504aa jmp 0x3050451
030504ac mov r8, rax
030504af mov ecx, 0xff000000
030504b4 and r8, rcx
030504b7 je 0x30504ef
030504b9 shr r8, 0x18
030504bd cmp r8b, 1
030504c1 jl 0x30504ef
030504c3 imul rdx, r9, 0x4b
030504c7 movsx rcx, r8b
030504cb add rdx, rcx
030504ce lea rcx, [rip + 0x2e9eb4b]
030504d5 mov rcx, qword ptr [rcx + rdx*8]
030504d9 cmp rcx, rax
030504dc setne al
030504df mov rbx, qword ptr [rsp + 0x30]
030504e4 mov rsi, qword ptr [rsp + 0x38]
030504e9 add rsp, 0x20
030504ed pop rdi
030504ee ret
030504ef cmp rax, rax
030504f2 mov rcx, rax
030504f5 setne al
030504f8 mov rbx, qword ptr [rsp + 0x30]
030504fd mov rsi, qword ptr [rsp + 0x38]
03050502 add rsp, 0x20
03050506 pop rdi
03050507 ret
03050508 mov al, 1
0305050a mov rbx, qword ptr [rsp + 0x30]
0305050f mov rsi, qword ptr [rsp + 0x38]
03050514 add rsp, 0x20
03050518 pop rdi
03050519 ret
0305051a mov rbx, qword ptr [rsp + 0x30]
0305051f xor al, al
03050521 mov rsi, qword ptr [rsp + 0x38]
03050526 add rsp, 0x20
0305052a pop rdi
0305052b ret
0305052c int3
0305052d int3
0305052e int3
0305052f int3

; RVA 0x30505c0
030505c0 mov qword ptr [rsp + 0x18], rbx
030505c5 push rbp
030505c6 push rsi
030505c7 push rdi
030505c8 push r12
030505ca push r13
030505cc push r14
030505ce push r15
030505d0 lea rbp, [rsp - 0x27]
030505d5 sub rsp, 0x100
030505dc mov rax, qword ptr [rip + 0x2e7477d]
030505e3 xor rax, rsp
030505e6 mov qword ptr [rbp + 0x17], rax
030505ea mov qword ptr [rbp - 0x71], rdx
030505ee mov r13, rcx
030505f1 mov ebx, dword ptr [rcx + 0x2c]
030505f4 test ebx, ebx
030505f6 je 0x3050aea
030505fc nop dword ptr [rax]
03050600 call qword ptr [rip + 0x21fc2a2]
03050606 cdq
03050607 idiv ebx
03050609 movsxd rax, edx
0305060c lea r8, [rax*8]
03050614 mov rcx, qword ptr [r13 + 0x20]
03050618 mov eax, dword ptr [rcx + r8]
0305061c mov dword ptr [rsp + 0x40], eax
03050620 mov eax, dword ptr [rcx + r8 + 4]
03050625 mov dword ptr [rsp + 0x44], eax
03050629 movsxd r9, dword ptr [r13 + 0x2c]
0305062d lea eax, [r9 - 1]
03050631 mov dword ptr [r13 + 0x2c], eax
03050635 cmp edx, eax
03050637 je 0x3050653
03050639 lea rdx, [rcx + r9*8]
0305063d mov eax, dword ptr [rdx - 8]
03050640 mov dword ptr [rcx + r8], eax
03050644 mov eax, dword ptr [rdx - 4]
03050647 mov dword ptr [rcx + r8 + 4], eax
0305064c mov dword ptr [rdx - 4], 0xffffffff
03050653 mov ecx, dword ptr [r13 + 0x38]
03050657 mov eax, dword ptr [r13 + 0x3c]
0305065b cmp ecx, eax
0305065d jg 0x3050676
0305065f inc eax
03050661 lea edx, [rcx + rcx]
03050664 cmp edx, eax
03050666 cmovl edx, eax
03050669 cmp ecx, edx
0305066b jge 0x3050676
0305066d lea rcx, [r13 + 0x30]
03050671 call 0x6cf600
03050676 movsxd rcx, dword ptr [r13 + 0x3c]
0305067a lea eax, [rcx + 1]
0305067d mov dword ptr [r13 + 0x3c], eax
03050681 mov rax, qword ptr [r13 + 0x30]
03050685 lea rdx, [rax + rcx*8]
03050689 mov eax, dword ptr [rsp + 0x40]
0305068d mov dword ptr [rdx], eax
0305068f mov eax, dword ptr [rsp + 0x44]
03050693 mov dword ptr [rdx + 4], eax
03050696 cmp dword ptr [r13 + 0x3c], 0x7530
0305069e jg 0x3050aea
030506a4 mov ecx, 0x40
030506a9 call 0x40fa150
030506ae mov rsi, rax
030506b1 mov qword ptr [rsp + 0x48], rax
030506b6 xor r9d, r9d
030506b9 test rax, rax
030506bc je 0x30506d2
030506be mov ecx, 8
030506c3 mov qword ptr [rax], r9
030506c6 lea rax, [rax + 8]
030506ca sub rcx, 1
030506ce jne 0x30506c3
030506d0 jmp 0x30506d5
030506d2 mov rsi, r9
030506d5 mov qword ptr [rsp + 0x50], rsi
030506da mov edx, 8
030506df mov qword ptr [rsp + 0x58], rdx
030506e4 mov r14d, r9d
030506e7 movdqa xmm0, xmmword ptr [rip + 0x28cf8f1]
030506ef movdqu xmmword ptr [rbp - 0x69], xmm0
030506f4 movdqa xmm1, xmmword ptr [rip + 0x28cebd4]
030506fc movdqu xmmword ptr [rbp - 0x59], xmm1
03050701 movdqa xmm0, xmmword ptr [rip + 0x28cebb7]
03050709 movdqu xmmword ptr [rbp - 0x29], xmm0
0305070e movdqa xmm1, xmmword ptr [rip + 0x28cebea]
03050716 movdqu xmmword ptr [rbp - 0x19], xmm1
0305071b mov r15, r9
0305071e mov r8d, r9d
03050721 nop dword ptr [rax]
03050725 nop word ptr [rax + rax]
03050730 mov ecx, dword ptr [rbp + r15 - 0x29]
03050735 mov eax, dword ptr [rbp + r15 - 0x69]
0305073a mov dword ptr [rbp - 0x79], eax
0305073d mov dword ptr [rbp - 0x75], ecx
03050740 cmp r8d, edx
03050743 jne 0x305080a
03050749 lea edi, [rdx + 1]
0305074c mov ecx, edx
0305074e cmp rdi, rcx
03050751 jbe 0x305080a
03050757 test edx, edx
03050759 je 0x3050760
0305075b lea eax, [rdx + rdx]
0305075e jmp 0x3050765
03050760 mov eax, 1
03050765 cmp rdi, rax
03050768 cmovb rdi, rax
0305076c cmp rdi, rcx
0305076f je 0x305080a
03050775 test rdi, rdi
03050778 je 0x30507e3
0305077a mov rcx, rdi
0305077d call 0xe5b320
03050782 mov rbx, rax
03050785 mov edx, r14d
03050788 xor r9d, r9d
0305078b test r14d, r14d
0305078e je 0x30507e9
03050790 cmp rdx, 2
03050794 jb 0x30507c3
03050796 lea r8, [rdx*8]
0305079e lea rax, [r8 - 8]
030507a2 add rax, rbx
030507a5 lea rcx, [r8 - 8]
030507a9 add rcx, rsi
030507ac cmp rbx, rcx
030507af ja 0x30507b6
030507b1 cmp rax, rsi
030507b4 jae 0x30507c3
030507b6 mov rdx, rsi
030507b9 mov rcx, rbx
030507bc call 0x4e67cbe
030507c1 jmp 0x30507e9
030507c3 lea rax, [rbx + r9*8]
030507c7 mov r8, rsi
030507ca sub r8, rbx
030507cd sub rdx, r9
030507d0 mov rcx, qword ptr [r8 + rax]
030507d4 mov qword ptr [rax], rcx
030507d7 lea rax, [rax + 8]
030507db sub rdx, 1
030507df jne 0x30507d0
030507e1 jmp 0x30507e9
030507e3 mov rbx, r9
030507e6 mov r14d, r9d
030507e9 call 0x40ea530
030507ee mov rdx, rsi
030507f1 mov rcx, rax
030507f4 call 0x41705c0
030507f9 mov rsi, rbx
030507fc mov qword ptr [rsp + 0x50], rbx
03050801 mov edx, edi
03050803 mov dword ptr [rsp + 0x58], edx
03050807 xor r9d, r9d
0305080a mov ecx, r14d
0305080d mov rax, qword ptr [rbp - 0x79]
03050811 mov qword ptr [rsi + rcx*8], rax
03050815 inc r14d
03050818 mov dword ptr [rbp - 0x7d], r14d
0305081c mov r8d, r14d
0305081f add r15, 4
03050823 cmp r15, 0x20
03050827 jb 0x3050730
0305082d mov rbx, qword ptr [r13 + 8]
03050831 xorps xmm0, xmm0
03050834 xor eax, eax
03050836 movups xmmword ptr [rbp - 0x61], xmm0
0305083a movups xmmword ptr [rbp - 0x51], xmm0
0305083e movups xmmword ptr [rbp - 0x41], xmm0
03050842 mov qword ptr [rbp - 0x31], rax
03050846 mov qword ptr [rbp - 0x49], r13
0305084a lea rax, [rip + 0x7cf]
03050851 mov qword ptr [rbp - 0x61], rax
03050855 lea rax, [rip - 0x2a6252c]
0305085c mov qword ptr [rbp - 0x59], rax
03050860 lea rax, [rip - 0x2a62567]
03050867 mov qword ptr [rbp - 0x51], rax
0305086b lea rax, [rbp - 0x61]
0305086f mov qword ptr [rbp - 0x69], rax
03050873 mov qword ptr [rbp - 0x29], r9
03050877 xor eax, eax
03050879 movups xmmword ptr [rbp - 0x21], xmm0
0305087d movups xmmword ptr [rbp - 0x11], xmm0
03050881 movups xmmword ptr [rbp - 1], xmm0
03050885 mov qword ptr [rbp + 0xf], rax
03050889 lea r8, [rbp - 0x21]
0305088d lea rdx, [rbp - 0x61]
03050891 lea rcx, [rbp - 0x61]
03050895 call 0x5ee330
0305089a mov qword ptr [rbp - 0x29], rax
0305089e lea rax, [rbp - 0x29]
030508a2 mov qword ptr [rsp + 0x38], rax
030508a7 mov byte ptr [rsp + 0x30], 1
030508ac mov byte ptr [rsp + 0x28], 1
030508b1 xor r9d, r9d
030508b4 lea r8, [rsp + 0x50]
030508b9 lea rdx, [rsp + 0x40]
030508be mov rcx, rbx
030508c1 call 0xe579c0
030508c6 nop
030508c7 mov rcx, qword ptr [rbp - 0x69]
030508cb test rcx, rcx
030508ce je 0x30508de
030508d0 mov rax, qword ptr [rcx + 0x10]
030508d4 xor r8d, r8d
030508d7 lea rdx, [rbp - 0x61]
030508db call rax
030508dd nop
030508de lea rdx, [rsp + 0x40]
030508e3 mov rcx, r13
030508e6 call 0x30503e0
030508eb test al, al
030508ed jne 0x3050b13
030508f3 call 0x40ea530
030508f8 mov r14, rax
030508fb mov rdi, qword ptr [rsp + 0x50]
03050900 test rdi, rdi
03050903 je 0x3050ad5
03050909 mov dword ptr [rsp + 0x48], 0xffffffff
03050911 mov r8d, dword ptr [rax + 0xc8]
03050918 test r8d, r8d
0305091b je 0x3050932
0305091d mov rcx, qword ptr [rax + 0x48]
03050921 cmp rdi, rcx
03050924 jb 0x3050932
03050926 add rcx, qword ptr [rax + 0xd0]
0305092d cmp rdi, rcx
03050930 jb 0x30509b0
03050932 mov edx, 1
03050937 cmp r8d, edx
0305093a jle 0x305095e
0305093c lea rcx, [rax + 0x50]
03050940 mov rax, qword ptr [rcx]
03050943 cmp rdi, rax
03050946 jb 0x3050953
03050948 add rax, 0x10000000
0305094e cmp rdi, rax
03050951 jb 0x30509b0
03050953 inc edx
03050955 add rcx, 8
03050959 cmp edx, r8d
0305095c jl 0x3050940
0305095e movzx eax, byte ptr [rip + 0x2ffb9df]
03050965 test al, al
03050967 je 0x3050aa6
0305096d mov rbx, qword ptr [r14 + 0xb30]
03050974 mov rcx, rbx
03050977 call qword ptr [rip + 0x21fabc3]
0305097d test eax, eax
0305097f jne 0x305098a
03050981 mov rcx, rbx
03050984 call qword ptr [rip + 0x21fac4e]
0305098a mov r8, qword ptr [r14 + 0xb38]
03050991 movsxd rax, dword ptr [r8 + 8]
03050995 test eax, eax
03050997 jne 0x30509d9
03050999 mov rcx, rbx
0305099c call qword ptr [rip + 0x21fac3e]
030509a2 mov rcx, rdi
030509a5 call qword ptr [rip + 0x21fb8c5]
030509ab jmp 0x3050ad5
030509b0 lea r8, [rsp + 0x48]
030509b5 mov rdx, rdi
030509b8 call 0x418aaf0
030509bd test al, al
030509bf je 0x305095e
030509c1 lea rcx, [r14 + 0xe8]
030509c8 mov r8, rdi
030509cb mov edx, dword ptr [rsp + 0x48]
030509cf call 0x4189370
030509d4 jmp 0x3050ad5
030509d9 mov rcx, rax
030509dc xor edx, edx
030509de mov rax, rdi
030509e1 div rcx
030509e4 movsxd rcx, edx
030509e7 mov rax, qword ptr [r8]
030509ea mov esi, dword ptr [rax + rcx*4]
030509ed test esi, esi
030509ef js 0x3050a08
030509f1 mov rdx, qword ptr [r8 + 0x20]
030509f5 mov ecx, esi
030509f7 cmp qword ptr [rdx + rcx*8], rdi
030509fb je 0x3050a0d
030509fd mov rax, qword ptr [r8 + 0x10]
03050a01 mov esi, dword ptr [rax + rcx*4]
03050a04 test esi, esi
03050a06 jns 0x30509f5
03050a08 mov esi, 0xffffffff
03050a0d mov rcx, rbx
03050a10 call qword ptr [rip + 0x21fabca]
03050a16 cmp esi, -1
03050a19 jne 0x3050a29
03050a1b mov rcx, rdi
03050a1e call qword ptr [rip + 0x21fb84c]
03050a24 jmp 0x3050ad5
03050a29 movzx eax, byte ptr [rip + 0x2ffb914]
03050a30 test al, al
03050a32 je 0x3050aa6
03050a34 mov rbx, qword ptr [r14 + 0xb30]
03050a3b mov rcx, rbx
03050a3e call qword ptr [rip + 0x21faafc]
03050a44 test eax, eax
03050a46 jne 0x3050a51
03050a48 mov rcx, rbx
03050a4b call qword ptr [rip + 0x21fab87]
03050a51 mov r8, qword ptr [r14 + 0xb38]
03050a58 movsxd rax, dword ptr [r8 + 8]
03050a5c test eax, eax
03050a5e je 0x3050a9d
03050a60 mov rcx, rax
03050a63 xor edx, edx
03050a65 mov rax, rdi
03050a68 div rcx
03050a6b movsxd rcx, edx
03050a6e mov rax, qword ptr [r8]
03050a71 mov edx, dword ptr [rax + rcx*4]
03050a74 test edx, edx
03050a76 js 0x3050a9d
03050a78 mov r9, qword ptr [r8 + 0x20]
03050a7c nop dword ptr [rax]
03050a80 mov ecx, edx
03050a82 cmp qword ptr [r9 + rcx*8], rdi
03050a86 je 0x3050a95
03050a88 mov rax, qword ptr [r8 + 0x10]
03050a8c mov edx, dword ptr [rax + rcx*4]
03050a8f test edx, edx
03050a91 jns 0x3050a80
03050a93 jmp 0x3050a9d
03050a95 mov rcx, r8
03050a98 call 0x782110
03050a9d mov rcx, rbx
03050aa0 call qword ptr [rip + 0x21fab3a]
03050aa6 call 0x4175da0
03050aab mov rbx, rax
03050aae mov rcx, rax
03050ab1 call qword ptr [rip + 0x21faa89]
03050ab7 test eax, eax
03050ab9 jne 0x3050ac4
03050abb mov rcx, rbx
03050abe call qword ptr [rip + 0x21fab14]
03050ac4 mov rcx, rdi
03050ac7 call 0x4175600
03050acc mov rcx, rbx
03050acf call qword ptr [rip + 0x21fab0b]
03050ad5 mov qword ptr [rsp + 0x50], 0
03050ade mov ebx, dword ptr [r13 + 0x2c]
03050ae2 test ebx, ebx
03050ae4 jne 0x3050600
03050aea xor al, al
03050aec mov rcx, qword ptr [rbp + 0x17]
03050af0 xor rcx, rsp
03050af3 call 0x4e65640
03050af8 mov rbx, qword ptr [rsp + 0x150]
03050b00 add rsp, 0x100
03050b07 pop r15
03050b09 pop r14
03050b0b pop r13
03050b0d pop r12
03050b0f pop rdi
03050b10 pop rsi
03050b11 pop rbp
03050b12 ret
03050b13 mov eax, dword ptr [rsp + 0x40]
03050b17 mov rcx, qword ptr [rbp - 0x71]
03050b1b mov dword ptr [rcx], eax
03050b1d mov eax, dword ptr [rsp + 0x44]
03050b21 mov dword ptr [rcx + 4], eax
03050b24 call 0x40ea530
03050b29 mov rdx, qword ptr [rsp + 0x50]
03050b2e mov rcx, rax
03050b31 call 0x41705c0
03050b36 mov al, 1
03050b38 jmp 0x3050aec

; RVA 0x3050b40
03050b40 mov qword ptr [rsp + 0x20], rbx
03050b45 push rbp
03050b46 sub rsp, 0x20
03050b4a mov rbx, qword ptr [rdx]
03050b4d mov rbp, rcx
03050b50 test rbx, rbx
03050b53 je 0x3050be8
03050b59 movsxd rax, dword ptr [rdx + 0xc]
03050b5d mov qword ptr [rsp + 0x40], rdi
03050b62 lea rdi, [rbx + rax*8]
03050b66 cmp rbx, rdi
03050b69 je 0x3050be3
03050b6b mov qword ptr [rsp + 0x30], rsi
03050b70 lea rsi, [rcx + 0x3c]
03050b74 mov r10, qword ptr [rbp + 0x30]
03050b78 test r10, r10
03050b7b je 0x3050bc5
03050b7d movsxd rax, dword ptr [rsi]
03050b80 lea r8, [r10 + rax*8]
03050b84 mov rax, r10
03050b87 cmp r10, r8
03050b8a je 0x3050bb7
03050b8c movzx r11d, word ptr [rbx]
03050b90 mov rdx, r10
03050b93 cmp word ptr [rdx], r11w
03050b97 jne 0x3050bab
03050b99 movzx ecx, word ptr [rbx + 2]
03050b9d cmp word ptr [rdx + 2], cx
03050ba1 jne 0x3050bab
03050ba3 mov ecx, dword ptr [rbx + 4]
03050ba6 cmp dword ptr [rdx + 4], ecx
03050ba9 je 0x3050bb7
03050bab add rax, 8
03050baf mov rdx, rax
03050bb2 cmp rax, r8
03050bb5 jne 0x3050b93
03050bb7 movsxd rcx, dword ptr [rsi]
03050bba lea rdx, [r10 + rcx*8]
03050bbe cmp rax, rdx
03050bc1 jne 0x3050bd5
03050bc3 jmp 0x3050bc9
03050bc5 lea rsi, [rbp + 0x3c]
03050bc9 lea rcx, [rbp + 0x20]
03050bcd mov rdx, rbx
03050bd0 call 0xe5af20
03050bd5 add rbx, 8
03050bd9 cmp rbx, rdi
03050bdc jne 0x3050b74
03050bde mov rsi, qword ptr [rsp + 0x30]
03050be3 mov rdi, qword ptr [rsp + 0x40]
03050be8 mov rbx, qword ptr [rsp + 0x48]
03050bed add rsp, 0x20
03050bf1 pop rbp
03050bf2 ret
03050bf3 int3

; RVA 0x3050de0
03050de0 mov qword ptr [rsp + 0x10], rbx
03050de5 mov qword ptr [rsp + 0x18], rsi
03050dea push rdi
03050deb sub rsp, 0x20
03050def mov edi, dword ptr [rcx + 0x2c]
03050df2 mov rsi, rdx
03050df5 mov rbx, rcx
03050df8 test edi, edi
03050dfa jle 0x3050e7d
03050e00 call qword ptr [rip + 0x21fbaa2]
03050e06 cdq
03050e07 mov ecx, 0x14
03050e0c cmp edi, ecx
03050e0e cmovb ecx, edi
03050e11 idiv ecx
03050e13 mov rcx, qword ptr [rbx + 0x20]
03050e17 sub edi, edx
03050e19 movsxd rdx, dword ptr [rbx + 0x2c]
03050e1d movsxd rax, edi
03050e20 lea r8, [rax*8 - 8]
03050e28 mov eax, dword ptr [rcx + rax*8 - 8]
03050e2c mov dword ptr [rsp + 0x30], eax
03050e30 mov eax, dword ptr [rcx + r8 + 4]
03050e35 lea ecx, [rdx - 1]
03050e38 mov dword ptr [rsp + 0x34], eax
03050e3c lea eax, [rdi - 1]
03050e3f mov dword ptr [rbx + 0x2c], ecx
03050e42 cmp eax, ecx
03050e44 je 0x3050e65
03050e46 mov rcx, qword ptr [rbx + 0x20]
03050e4a mov eax, dword ptr [rcx + rdx*8 - 8]
03050e4e lea rdx, [rcx + rdx*8]
03050e52 mov dword ptr [rcx + r8], eax
03050e56 mov eax, dword ptr [rdx - 4]
03050e59 mov dword ptr [rcx + r8 + 4], eax
03050e5e mov dword ptr [rdx - 4], 0xffffffff
03050e65 lea rdx, [rsp + 0x30]
03050e6a mov rcx, rbx
03050e6d call 0x30503e0
03050e72 test al, al
03050e74 jne 0x3050e8f
03050e76 mov edi, dword ptr [rbx + 0x2c]
03050e79 test edi, edi
03050e7b jg 0x3050e00
03050e7d xor al, al
03050e7f mov rbx, qword ptr [rsp + 0x38]
03050e84 mov rsi, qword ptr [rsp + 0x40]
03050e89 add rsp, 0x20
03050e8d pop rdi
03050e8e ret
03050e8f mov eax, dword ptr [rsp + 0x30]
03050e93 mov rbx, qword ptr [rsp + 0x38]
03050e98 mov dword ptr [rsi], eax
03050e9a mov eax, dword ptr [rsp + 0x34]
03050e9e mov dword ptr [rsi + 4], eax
03050ea1 mov al, 1
03050ea3 mov rsi, qword ptr [rsp + 0x40]
03050ea8 add rsp, 0x20
03050eac pop rdi
03050ead ret

; RVA 0x3051020
03051020 mov qword ptr [rsp + 8], rbx
03051025 push rdi
03051026 sub rsp, 0x20
0305102a mov rbx, rdx
0305102d mov rdi, rcx
03051030 mov rdx, qword ptr [rdx]
03051033 mov rcx, qword ptr [rcx + 0x18]
03051037 call 0x30503e0
0305103c test al, al
0305103e je 0x3051064
03051040 mov rcx, qword ptr [rdi + 0x18]
03051044 mov rdx, qword ptr [rbx]
03051047 add rcx, 0x30
0305104b call 0x117beb0
03051050 test al, al
03051052 jne 0x3051064
03051054 mov rcx, qword ptr [rdi + 0x18]
03051058 mov rdx, qword ptr [rbx]
0305105b add rcx, 0x20
0305105f call 0xe5af20
03051064 mov rbx, qword ptr [rsp + 0x30]
03051069 mov al, 1
0305106b add rsp, 0x20
0305106f pop rdi
03051070 ret

; RVA 0x2cd3e70
02cd3e70 push rdi
02cd3e72 push r12
02cd3e74 sub rsp, 0x48
02cd3e78 mov rax, qword ptr [rcx + 0x170]
02cd3e7f mov qword ptr [rsp + 0x60], rbx
02cd3e84 mov qword ptr [rsp + 0x68], rbp
02cd3e89 mov dword ptr [rcx + 0x1d4], 0
02cd3e93 mov rbp, qword ptr [r8 + 8]
02cd3e97 mov rbx, qword ptr [r8]
02cd3e9a mov qword ptr [rsp + 0x70], rsi
02cd3e9f mov rsi, rcx
02cd3ea2 mov qword ptr [rsp + 0x30], r15
02cd3ea7 mov r15, qword ptr [rax + 0x80]
02cd3eae movzx r12d, dl
02cd3eb2 cmp rbx, rbp
02cd3eb5 je 0x2cd3f7b
02cd3ebb mov qword ptr [rsp + 0x40], r13
02cd3ec0 lea rcx, [rip + 0x321d229]
02cd3ec7 mov qword ptr [rsp + 0x38], r14
02cd3ecc mov r13d, 0xffff
02cd3ed2 lea r14, [rcx + r12*8]
02cd3ed6 nop word ptr [rax + rax]
02cd3ee0 mov r8, qword ptr [r14]
02cd3ee3 xor r9d, r9d
02cd3ee6 mov rdx, rbx
02cd3ee9 mov rcx, r15
02cd3eec call 0xe386c0
02cd3ef1 cmp ax, r13w
02cd3ef5 je 0x2cd3f5b
02cd3ef7 mov rcx, qword ptr [rsi + 0x190]
02cd3efe mov rdx, rbx
02cd3f01 movzx eax, ax
02cd3f04 mov rcx, qword ptr [rcx + rax*8]
02cd3f08 call 0x3027e40
02cd3f0d lea rdi, [rsi + 0x1c8]
02cd3f14 mov ecx, dword ptr [rdi + 8]
02cd3f17 cmp dword ptr [rdi + 0xc], ecx
02cd3f1a jne 0x2cd3f42
02cd3f1c lea edx, [rcx + 1]
02cd3f1f cmp rdx, rcx
02cd3f22 jbe 0x2cd3f42
02cd3f24 test ecx, ecx
02cd3f26 je 0x2cd3f2c
02cd3f28 add ecx, ecx
02cd3f2a jmp 0x2cd3f31
02cd3f2c mov ecx, 1
02cd3f31 mov eax, ecx
02cd3f33 mov rcx, rdi
02cd3f36 cmp rdx, rax
02cd3f39 cmovb rdx, rax
02cd3f3d call 0x1112f00
02cd3f42 mov ecx, dword ptr [rdi + 0xc]
02cd3f45 mov rax, qword ptr [rdi]
02cd3f48 lea rdx, [rax + rcx*8]
02cd3f4c mov eax, dword ptr [rbx]
02cd3f4e mov dword ptr [rdx], eax
02cd3f50 mov eax, dword ptr [rbx + 4]
02cd3f53 mov dword ptr [rdx + 4], eax
02cd3f56 inc dword ptr [rdi + 0xc]
02cd3f59 jmp 0x2cd3f62
02cd3f5b lea rdi, [rsi + 0x1c8]
02cd3f62 add rbx, 8
02cd3f66 cmp rbx, rbp
02cd3f69 jne 0x2cd3ee0
02cd3f6f mov r14, qword ptr [rsp + 0x38]
02cd3f74 mov r13, qword ptr [rsp + 0x40]
02cd3f79 jmp 0x2cd3f82
02cd3f7b lea rdi, [rcx + 0x1c8]
02cd3f82 cmp dword ptr [rsi + 0x1d4], 0
02cd3f89 mov rsi, qword ptr [rsp + 0x70]
02cd3f8e mov r15, qword ptr [rsp + 0x30]
02cd3f93 mov rbp, qword ptr [rsp + 0x68]
02cd3f98 mov rbx, qword ptr [rsp + 0x60]
02cd3f9d jbe 0x2cd3fe8
02cd3f9f mov rax, qword ptr [rip + 0x331d44a]
02cd3fa6 mov rcx, qword ptr [rax + 0xa8]
02cd3fad call 0x2cd8390
02cd3fb2 mov rdx, qword ptr [rdi]
02cd3fb5 mov qword ptr [rsp + 0x20], rdx
02cd3fba test rdx, rdx
02cd3fbd je 0x2cd3fce
02cd3fbf movsxd rcx, dword ptr [rdi + 0xc]
02cd3fc3 lea rdx, [rdx + rcx*8]
02cd3fc7 mov qword ptr [rsp + 0x28], rdx
02cd3fcc jmp 0x2cd3fd7
02cd3fce mov qword ptr [rsp + 0x28], 0
02cd3fd7 lea r8, [rsp + 0x20]
02cd3fdc movzx edx, r12b
02cd3fe0 mov rcx, rax
02cd3fe3 call 0x302cbc0
02cd3fe8 add rsp, 0x48
02cd3fec pop r12
02cd3fee pop rdi
02cd3fef ret

; RVA 0x3027e40
03027e40 mov qword ptr [rsp + 0x10], rsi
03027e45 mov qword ptr [rsp + 0x18], rdi
03027e4a mov qword ptr [rsp + 0x20], r13
03027e4f push rbp
03027e50 push r14
03027e52 push r15
03027e54 mov rbp, rsp
03027e57 sub rsp, 0x70
03027e5b mov rax, qword ptr [rcx + 0xd0]
03027e62 mov r14, rcx
03027e65 mov rsi, rdx
03027e68 mov qword ptr [rbp - 0x50], 0
03027e70 mov dword ptr [rbp - 0x48], 0
03027e77 mov r8, qword ptr [rax + 0x170]
03027e7e mov r15, qword ptr [r8 + 0x80]
03027e85 lea r8, [rbp - 0x50]
03027e89 mov rcx, r15
03027e8c call 0xe4b8b0
03027e91 lea rdx, [rbp - 0x50]
03027e95 lea rcx, [rbp - 0x40]
03027e99 call 0xe4fe00
03027e9e mov eax, dword ptr [rbp - 0x40]
03027ea1 mov rcx, qword ptr [r14 + 0xd0]
03027ea8 cdq
03027ea9 mov r8d, dword ptr [r14 + 0x13c]
03027eb0 and edx, 0x1f
03027eb3 lea r9d, [rdx + rax]
03027eb7 mov eax, dword ptr [rbp - 0x3c]
03027eba cdq
03027ebb sar r9d, 5
03027ebf and edx, 0x1f
03027ec2 add eax, edx
03027ec4 mov rdx, qword ptr [rcx + 0x170]
03027ecb xor ecx, ecx
03027ecd sar eax, 5
03027ed0 mov edi, ecx
03027ed2 mov r13, qword ptr [rdx + 0x88]
03027ed9 test r8, r8
03027edc je 0x3028031
03027ee2 mov rdx, qword ptr [r14 + 0x130]
03027ee9 mov qword ptr [rsp + 0x90], rbx
03027ef1 mov rbx, qword ptr [rdx]
03027ef4 cmp word ptr [rbx + 0x34], r9w
03027ef9 jne 0x3027f07
03027efb cmp word ptr [rbx + 0x36], ax
03027eff jne 0x3027f07
03027f01 cmp dword ptr [rbx + 0x38], -1
03027f05 je 0x3027f18
03027f07 inc rdi
03027f0a add rdx, 8
03027f0e cmp rdi, r8
03027f11 jb 0x3027ef1
03027f13 jmp 0x3028029
03027f18 mov r9d, dword ptr [rbx + 0x1c]
03027f1c test r9d, r9d
03027f1f je 0x3027f56
03027f21 mov r8, qword ptr [rbx + 0x10]
03027f25 movzx r10d, word ptr [rsi]
03027f29 nop dword ptr [rax]
03027f30 mov edx, ecx
03027f32 cmp word ptr [r8 + rdx*8], r10w
03027f37 jne 0x3027f4f
03027f39 movzx eax, word ptr [rsi + 2]
03027f3d cmp word ptr [r8 + rdx*8 + 2], ax
03027f43 jne 0x3027f4f
03027f45 mov eax, dword ptr [rsi + 4]
03027f48 cmp dword ptr [r8 + rdx*8 + 4], eax
03027f4d je 0x3027f5b
03027f4f inc ecx
03027f51 cmp ecx, r9d
03027f54 jb 0x3027f30
03027f56 mov ecx, 0xffffffff
03027f5b movsxd rdx, ecx
03027f5e lea rcx, [rbx + 0x10]
03027f62 call 0x2cd8720
03027f67 mov rdx, rsi
03027f6a mov rcx, rbx
03027f6d call 0x3067a10
03027f72 cmp byte ptr [r14 + 0x10], 0x19
03027f77 jne 0x3027f96
03027f79 mov rdx, rsi
03027f7c mov rcx, r15
03027f7f call 0xe37c80
03027f84 test rax, rax
03027f87 je 0x3027f96
03027f89 movabs rcx, 0xffbfffffffffffff
03027f93 and qword ptr [rax], rcx
03027f96 cmp dword ptr [rbx + 0x1c], 0
03027f9a jne 0x3027fa7
03027f9c mov rdx, rdi
03027f9f mov rcx, r14
03027fa2 call 0x3028180
03027fa7 cmp byte ptr [r14 + 0x11], 0
03027fac je 0x3028021
03027fae lea r8, [rbp - 0x50]
03027fb2 mov rdx, rsi
03027fb5 mov rcx, r15
03027fb8 call 0xe4b8b0
03027fbd lea r8, [rbp - 0x50]
03027fc1 mov qword ptr [rbp - 0x50], 0
03027fc9 mov rdx, rsi
03027fcc mov dword ptr [rbp - 0x48], 0
03027fd3 mov rcx, r15
03027fd6 call 0xe4b8b0
03027fdb lea rdx, [rbp - 0x50]
03027fdf lea rcx, [rbp - 0x40]
03027fe3 call 0xe4fe00
03027fe8 mov rcx, qword ptr [rbp - 0x40]
03027fec lea rdx, [rbp - 0x28]
03027ff0 movzx eax, byte ptr [r14 + 0x11]
03027ff5 mov qword ptr [rbp - 0x28], rcx
03027ff9 movzx ecx, byte ptr [r14 + 0x10]
03027ffe mov byte ptr [rbp - 0x20], cl
03028001 lea rcx, [r13 + 0x18]
03028005 mov qword ptr [rbp - 0x1c], 0
0302800d mov dword ptr [rbp - 0x14], 0
03028014 mov byte ptr [rbp - 0x1f], 0
03028018 mov word ptr [rbp - 0xc], ax
0302801c call 0xfe0e20
03028021 mov byte ptr [r14 + 0xd8], 1
03028029 mov rbx, qword ptr [rsp + 0x90]
03028031 lea r11, [rsp + 0x70]
03028036 mov rsi, qword ptr [r11 + 0x28]
0302803a mov rdi, qword ptr [r11 + 0x30]
0302803e mov r13, qword ptr [r11 + 0x38]
03028042 mov rsp, r11
03028045 pop r15
03028047 pop r14
03028049 pop rbp
0302804a ret
