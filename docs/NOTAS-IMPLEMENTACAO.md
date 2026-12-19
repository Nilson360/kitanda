# Notas de implementação — Kitanda

## Versões instaladas
- **Expo SDK**: `58.1.4` (`expo-router ~58.1.1`, React Native `0.88.2`, React `19.3.0`)
- **NativeWind**: `4.2.7` (Tailwind CSS `3.4.x`) com `tailwind.config.js` baseado em `design/tokens.json`
- **Supabase JS**: `@supabase/supabase-js` v2 com fluxo PKCE e `LargeSecureStore`
- **React Native Firebase**: `@react-native-firebase/app` e `@react-native-firebase/messaging` (API modular)
- **Peer dependency note**: `expo-router` inclui pacotes Radix que pedem `react-dom`; fixou-se `react-dom@19.3.0` para coincidir com `react@19.3.0`.

## Diferenças / extensões em relação aos docs de entrega
1. **Multi-linguagem (i18n)**: além de `pt-AO` (predefinição obrigatória da app), foram adicionados `en`, `fr` e `es` em `src/i18n/`. O selector **Idioma** em `Definições` altera imediatamente todos os textos da interface, persiste localmente em `AsyncStorage` e sincroniza `profiles.locale` quando há sessão.
2. **Firebase e Google Sign-In em `app.config.ts`**: a inclusão de `googleServicesFile`, do plugin `@react-native-firebase/*` e de `iosUrlScheme` é condicional à existência dos ficheiros/variáveis de ambiente para permitir validação e desenvolvimento antes da configuração da consola Firebase/Google.
3. **Temporizador em segundo plano**: implementado na v1 com aviso "Mantenha a Kitanda aberta durante o temporizador" (proposta #6 em `decisoes-em-aberto.md`).
4. **Modo escuro**: na v1 apenas o modo claro está desenhado; a opção em Definições apresenta nota informativa (proposta #3 em `decisoes-em-aberto.md`).
5. **Apple Sign-In no Android**: escondido no Android na v1 (proposta #4 em `decisoes-em-aberto.md`).
6. **Pasta `kitanda-handoff/`**: excluída do tracking do Git via `.gitignore` (juntamente com `kitanda-handoff.zip`).
7. **Portas Supabase locais (`5632x`)**: `supabase/config.toml` usa portas `56321–56327` em vez de `54321–54327` para evitar conflitos com outros projectos Supabase locais em execução no Docker.
8. **NativeWind runtime desactivado no RN 0.88**: `react-native-css-interop@0.2.7` acede de forma imediata a `ImageBackground` (obsoleto no React Native 0.88), gerando aviso ao arrancar. Como toda a interface usa directamente os tokens em `src/theme/tokens.ts` (sem `className`), o plugin `nativewind/babel`, `withNativeWind` e `import '../global.css'` foram removidos.
9. **Guarda de módulos nativos Firebase**: `src/lib/push.ts` verifica `TurboModuleRegistry.get('NativeRNFBTurboApp')` e `NativeRNFBTurboMessaging` antes de fazer `require('@react-native-firebase/*')`, evitando erros em ambientes sem os módulos nativos ligados.
