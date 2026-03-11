/**
 * NEC Code Reference Lookup Tool — search and retrieve NEC 2023 code
 * requirements relevant to electrical service work.
 */
import { Type } from "@sinclair/typebox";
import { NEC_ARTICLES, lookupArticle, searchArticles } from "../data/nec-reference.js";

export function createNecLookupTool() {
  return {
    name: "nec_lookup",
    label: "NEC Code Reference",
    description: [
      "Look up NEC 2023 (National Electrical Code) requirements for common electrical work.",
      "Covers GFCI (210.8), AFCI (210.12), receptacle spacing (210.52), load calculations (220),",
      "services (230), grounding (250), wire ampacity (310.16), NM cable (334), EV charging (625),",
      "surge protection (242.2), smoke detectors (760), working space (110.26), and more.",
      "",
      "Actions:",
      "- 'lookup': Look up a specific NEC article by number",
      "- 'search': Search articles by keyword (e.g. 'GFCI', 'EV charger', 'panel')",
      "- 'list': List all available NEC article references",
      "- 'requirements_for_job': Get all NEC requirements for a specific job type",
    ].join("\n"),
    parameters: Type.Object({
      action: Type.String({
        description: "Action: lookup | search | list | requirements_for_job",
      }),
      article: Type.Optional(
        Type.String({ description: "NEC article number (e.g. '210.8', '310.16', '625')" }),
      ),
      query: Type.Optional(
        Type.String({ description: "Search query (e.g. 'GFCI', 'grounding', 'EV charger', 'kitchen outlets')" }),
      ),
      job_type: Type.Optional(
        Type.String({
          description: "Job type for requirements lookup: panel_upgrade | ev_charger | rewire | outlet_addition | lighting | generator | hot_tub | smoke_detectors",
        }),
      ),
    }),

    async execute(_id: string, params: Record<string, unknown>) {
      const action = String(params.action ?? "").trim();

      if (action === "list") {
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              articles: NEC_ARTICLES.map((a) => ({
                article: a.article,
                title: a.title,
                summary: a.summary,
              })),
            }, null, 2),
          }],
        };
      }

      if (action === "lookup") {
        const articleNum = String(params.article ?? "").trim();
        if (!articleNum) throw new Error("article number required");

        const article = lookupArticle(articleNum);
        if (!article) {
          const suggestions = searchArticles(articleNum);
          throw new Error(
            `Article '${articleNum}' not found. ${
              suggestions.length > 0
                ? `Related: ${suggestions.map((a) => `${a.article} (${a.title})`).join(", ")}`
                : `Available: ${NEC_ARTICLES.map((a) => a.article).join(", ")}`
            }`,
          );
        }

        return {
          content: [{ type: "text", text: JSON.stringify(article, null, 2) }],
        };
      }

      if (action === "search") {
        const query = String(params.query ?? "").trim();
        if (!query) throw new Error("query required for search");

        const results = searchArticles(query);
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              query,
              resultCount: results.length,
              results,
            }, null, 2),
          }],
        };
      }

      if (action === "requirements_for_job") {
        const jobType = String(params.job_type ?? "").trim();
        if (!jobType) throw new Error("job_type required");

        const jobArticleMap: Record<string, string[]> = {
          panel_upgrade: ["230", "250", "110.26", "242.2", "408.36", "220", "310.16"],
          ev_charger: ["625", "210.8", "310.16", "240.4"],
          rewire: ["210.8", "210.12", "210.52", "220", "230", "250", "334", "406.12", "242.2", "760"],
          outlet_addition: ["210.52", "210.12", "210.8", "406.12", "314.16"],
          lighting: ["210.12", "410.116", "314.27"],
          generator: ["702.4", "250"],
          hot_tub: ["680", "210.8", "250"],
          smoke_detectors: ["760"],
          kitchen_remodel: ["210.8", "210.12", "210.52", "406.12"],
          bathroom: ["210.8", "210.12", "406.12"],
          garage: ["210.8", "210.52"],
          outdoor: ["210.8", "406.9"],
        };

        const articleNums = jobArticleMap[jobType];
        if (!articleNums) {
          throw new Error(
            `Unknown job type '${jobType}'. Available: ${Object.keys(jobArticleMap).join(", ")}`,
          );
        }

        const articles = articleNums
          .map((num) => lookupArticle(num))
          .filter((a): a is NonNullable<typeof a> => a != null);

        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              jobType,
              applicableArticles: articles,
              summary: articles.map((a) => `NEC ${a.article} (${a.title}): ${a.requirements[0]}`),
            }, null, 2),
          }],
        };
      }

      throw new Error("Unknown action. Valid: lookup, search, list, requirements_for_job");
    },
  };
}
