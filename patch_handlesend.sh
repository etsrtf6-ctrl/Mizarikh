sed -i 's/async function handleSend(customText?: string) {/async function handleSend(customText?: string, overrideHistory?: ChatMessage[]) {/g' src/components/NadimAssistant.tsx
