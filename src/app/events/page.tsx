import { Suspense } from "react";
import { createOpenGraph, createTwitter } from "@/lib/seo";
import type { Metadata } from "next";
import EventsHero from "@/components/events/EventsHero";
import FeaturedEvent from "@/components/events/FeaturedEvent";
import UpcomingEvents from "@/components/events/UpcomingEvents";
import PastActivities from "@/components/events/PastActivities";
import EventsImpact from "@/components/events/EventsImpact";
import Testimonials from "@/components/events/Testimonials";
import EventsNewsletter from "@/components/events/EventsNewsletter";
import EventsCTA from "@/components/events/EventsCTA";
import {
  fetchUpcomingEvents,
  formatEventDate,
  resolveEffectiveEventStatus,
  resolveEventCoverImage,
  type BackendEvent,
} from "@/lib/backendApi";
import type { ActivityItem } from "@/components/events/ActivityCard";
import type { EventItem } from "@/components/events/EventCard";

export const metadata: Metadata = {
  title: "Events & Community Activities | HRSJM",
  description:
    "Participate in nationwide legal awareness workshops, human rights rallies, charity drives, and grassroots community conferences organized by HRSJM across India.",
  keywords: [
    "HRSJM Events",
    "Human Rights Workshops India",
    "Legal Awareness Camps",
    "Social Justice Campaigns",
    "NGO Conferences India",
    "Community Drives Mumbai",
  ],
  alternates: {
    canonical: "/events",
  },
  openGraph: createOpenGraph({
    title: "Events & Community Activities | HRSJM",
    description:
      "Participate in nationwide legal awareness workshops, human rights rallies, charity drives, and grassroots community conferences organized by HRSJM across India.",
    urlPath: "/events",
    image: "/home-hero-bg.png",
    imageAlt: "Events & Community Activities | HRSJM",
  }),
  twitter: createTwitter({
    title: "Events & Community Activities | HRSJM",
    description:
      "Participate in nationwide legal awareness workshops, human rights rallies, charity drives, and grassroots community conferences organized by HRSJM across India.",
    image: "/home-hero-bg.png",
  }),
};

// Enable ISR (Incremental Static Regeneration) for fast page loads
export const revalidate = 60;

function EventsContentSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 animate-pulse">
      <div className="h-64 rounded-2xl bg-[#0B2F52]/10" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-72 rounded-xl bg-[#0B2F52]/10" />
        <div className="h-72 rounded-xl bg-[#0B2F52]/10" />
        <div className="h-72 rounded-xl bg-[#0B2F52]/10" />
      </div>
    </section>
  );
}

async function EventsDynamicContent() {
  let pastActivities: ActivityItem[] = [];
  let featuredEvent: BackendEvent | null = null;
  let upcomingEventItems: EventItem[] = [];

  try {
    const allEventsData = await fetchUpcomingEvents({ limit: 50 });
    const allItems = allEventsData.items || [];
    const activeItems = allItems.filter((item: BackendEvent) => {
      const eff = resolveEffectiveEventStatus(item);
      return eff === "UPCOMING" || eff === "ONGOING";
    });
    const completedItems = allItems
      .filter((item: BackendEvent) => resolveEffectiveEventStatus(item) === "COMPLETED")
      .slice(0, 6);

    // 1. Process featured event from active (upcoming/ongoing) items
    if (activeItems.length > 0) {
      const explicitlyFeatured = activeItems.find(
        (item: BackendEvent) =>
          item.tags &&
          Array.isArray(item.tags) &&
          item.tags.some((t: string) => {
            const clean = t.trim().toLowerCase();
            return clean === "featured" || clean === "featured event";
          })
      );
      const rawFeatured = explicitlyFeatured || activeItems[0];
      if (rawFeatured) {
        featuredEvent = {
          ...rawFeatured,
          cover_image_url: resolveEventCoverImage(
            rawFeatured.cover_image_url,
            rawFeatured.category,
            rawFeatured.id
          ),
        };
      }

      upcomingEventItems = activeItems.map((event: BackendEvent) => {
        const eff = resolveEffectiveEventStatus(event);
        return {
          id: event.id,
          title: event.title,
          description:
            event.short_information ||
            event.description ||
            "Join our community initiative for human rights and public welfare.",
          date: formatEventDate(event.start_at),
          location: event.location || event.address || "India",
          status: eff === "ONGOING" ? "Ongoing" : "Upcoming",
          statusType: "open",
          image: resolveEventCoverImage(
            event.cover_image_url,
            event.category,
            event.id
          ),
          action: {
            label: "View Details",
            type: "link",
          },
          href: `/events/${event.id}`,
          isDonationEnabled: Boolean(event.is_donation_enabled),
        };
      });
    }

    // 2. Process completed / past events for past activities
    if (completedItems.length > 0) {
      pastActivities = completedItems.map((event) => ({
        id: event.id,
        title: event.title,
        subtitle:
          event.short_information ||
          event.description?.slice(0, 80) ||
          undefined,
        date: formatEventDate(event.start_at),
        location: event.location || event.address || "India",
        category: event.category || "Community",
        image: resolveEventCoverImage(
          event.cover_image_url,
          event.category,
          event.id
        ),
        href: `/events/${event.id}`,
      }));
    }
  } catch (err) {
    console.warn("Could not fetch events for EventsPage:", err);
  }

  return (
    <>
      <FeaturedEvent initialEvent={featuredEvent} />
      <UpcomingEvents initialEvents={upcomingEventItems} />
      <PastActivities initialActivities={pastActivities} />
    </>
  );
}

export default function EventsPage() {
  return (
    <>
      <EventsHero />
      <Suspense fallback={<EventsContentSkeleton />}>
        <EventsDynamicContent />
      </Suspense>
      <EventsImpact />
      <Testimonials />
      <EventsNewsletter />
      <EventsCTA />
    </>
  );
}
