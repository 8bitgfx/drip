// Tests exercise every tool and the full loop unless a test asks for the defaults (core tools, fast loop).
process.env.DRIP_TOOLS ??= "all";
process.env.DRIP_LOOP ??= "full";
// Strict mode too (gates.enforce, off by default): the older tests walk the gated loop. light.test.mjs covers the defaults.
process.env.DRIP_STRICT ??= "1";
// Tests are one session: tasks they save are owned by it, and processes they spawn inherit it (state.mjs adopts no ownerless task).
process.env.CLAUDE_CODE_SESSION_ID = "drip-test-session";
