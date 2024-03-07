# Title: Separate Internationalization (i18n) Management for Web, iOS, and Android Clients
## Status: Open
## Context:
We (Elrond team) have huddled on the approach to internationalization (i18n) across different clients including web, iOS, and Android platforms. As of our current stage, without an admin tool to manage translations, the decision was made to maintain separate i18n systems for each platform until the future development of such a tool, which is anticipated post-launch of the 3.0 app version. This method involves developers managing translations directly within the Integrated Development Environments (IDEs) and applying them at build time.

## Decision:
We will keep the internationalization (i18n) process separate for each client platform (web, iOS, and Android) until the development of an administrative tool that enables the management of translation strings. This decision is to be revisited post-launch of the 3.0 app version, where the possibility of integrating a centralized i18n management system will be explored.

## Pros:
Developer-Managed Translations: This approach allows translations to be directly managed by developers through their respective IDEs, keeping the development workflow simple.
Immediate Closure on i18n: Considering the separate i18n systems as a completed task allows the team to focus on other areas of development; internationalization does not become a bottleneck for the web, iOS, and Android apps.

## Trade-offs:
Manual Translation and Development Work: Any modifications or additions to the internationalized strings will need to be done by a member of the Elrond team in Github.
Lack of Shared Strings Across Platforms: The approach leads to redundancy, as identical strings used across the web, iOS, and Android platforms will have to be managed and translated separately. When we migrate to a centralized system, we'll need to audit this and combine where we can.

## Future Considerations:
After launch and maturation of the nimbus admin, we should come back to this decision and explore moving centralized i18n of non-content strings to the admin.
