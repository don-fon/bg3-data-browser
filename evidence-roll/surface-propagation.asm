; bg3_dx11.exe SHA256 96c77045bd06acf4821a0e3c7a44938b51adba19b41d696289693878177c2791
; slot 0x5ef2080 -> 0x302a6a0
; slot 0x57ea820 -> 0x30505c0
; slot 0x57ea828 -> 0x3050b40
; slot 0x57ea7e8 -> 0x3050de0
; slot 0x57e5808 -> 0x2fb0990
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

; RVA 0x2fb12ef
02fb12ef mov byte ptr [rsp + 0x20], 1
02fb12f4 movzx r9d, byte ptr [rsi + 0x84]
02fb12fc mov r8b, 1
02fb12ff lea rdx, [rbp - 0x50]
02fb1303 mov rcx, r10
02fb1306 call 0x3028200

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
