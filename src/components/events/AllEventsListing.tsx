"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { formatEventDate, resolveEffectiveEventStatus, resolveEventCoverImage, type BackendEvent } from "@/lib/backendApi";
import EventCard, { type EventItem } from "./EventCard";
import shared from "./events.module.css";
import styles from "./allEvents.module.css";

type AllEventsItem = EventItem & { category: string };

const PAGE_SIZE = 6;

export default function AllEventsListing() {
  const [activeFilter, setActiveFilter] = useState<string>("All Events");
  const [activeStatus, setActiveStatus] = useState<string>("All Events");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [page, setPage] = useState(1);
  const [eventsList, setEventsList] = useState<AllEventsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const gridRef = useRef<HTMLDivElement>(null);

  // Fetch dynamic events from backend database on mount
  useEffect(() => {
    let isMounted = true;
    async function loadDynamicEvents() {
      try {
        const res = await fetch("/api/events?limit=100", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.success && Array.isArray(data.items)) {
          const mappedDbEvents: AllEventsItem[] = data.items.map((event: BackendEvent) => {
            const rawCat = (event.category || "Community").trim();
            const category = rawCat.charAt(0).toUpperCase() + rawCat.slice(1);
            const effStatus = resolveEffectiveEventStatus(event);
            const isUpcoming = effStatus === "UPCOMING";
            const isOngoing = effStatus === "ONGOING";
            return {
              id: event.id,
              title: event.title,
              category,
              description:
                event.short_information ||
                event.description ||
                "HRSJM grassroots initiative for social empowerment and legal protection.",
              date: formatEventDate(event.start_at),
              location: event.location || event.address || "India",
              status: isUpcoming
                ? "Upcoming"
                : isOngoing
                  ? "Ongoing"
                  : "Completed",
              statusType: isUpcoming
                ? "open"
                : isOngoing
                  ? "open"
                  : "completed",
              image: resolveEventCoverImage(event.cover_image_url, event.category, event.id),
              action: {
                label: "View Details",
                type: "link",
              },
              href: `/events/${event.id}`,
              isDonationEnabled: Boolean(event.is_donation_enabled),
            };
          });

          if (isMounted) {
            setEventsList(mappedDbEvents);
          }
        }
      } catch (err) {
        console.warn("Could not fetch live events for listing:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadDynamicEvents();
    return () => {
      isMounted = false;
    };
  }, []);

  // Compute dynamic filter categories including any custom categories in database
  const filters = ["All Events", "Upcoming", "Ongoing", "Past"];

  const statusCounts = useMemo<Record<string, number>>(() => ({
    "All Events": eventsList.length,
    Upcoming: eventsList.filter((event) => event.status === "Upcoming").length,
    Ongoing: eventsList.filter((event) => event.status === "Ongoing").length,
    Past: eventsList.filter((event) => event.status === "Completed").length,
  }), [eventsList]);

  const filteredEvents = useMemo(() => {
    return eventsList.filter((event) => {
      const matchesStatus =
        activeStatus === "All Events" ||
        (activeStatus === "Past"
          ? event.status === "Completed"
          : event.status === activeStatus);
      const matchesCategory =
        activeFilter === "All Events" ||
        event.category.toLowerCase() === activeFilter.toLowerCase();
      const normalizedQuery = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !normalizedQuery ||
        event.title.toLowerCase().includes(normalizedQuery) ||
        event.location.toLowerCase().includes(normalizedQuery) ||
        event.description.toLowerCase().includes(normalizedQuery) ||
        event.category.toLowerCase().includes(normalizedQuery);

      return matchesStatus && matchesCategory && matchesSearch;
    });
  }, [eventsList, activeStatus, activeFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleEvents = filteredEvents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function applyFilter(filter: string) {
    setActiveStatus(filter);
    setPage(1);
  }

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSearchQuery(e.target.value);
    setPage(1);
  }

  function clearSearch() {
    setSearchQuery("");
    setPage(1);
  }

  function resetAllFilters() {
    setActiveFilter("All Events");
    setActiveStatus("All Events");
    setSearchQuery("");
    setPage(1);
  }

  function goToPage(targetPage: number) {
    setPage(targetPage);
    if (gridRef.current) {
      gridRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <section className={styles.listingSection} aria-label="Browse and filter events">
      <div className={styles.sectionInner}>
        <div className={styles.listingHeader}>
          <span className={styles.listingHeaderIcon} aria-hidden="true">
            <CalendarDays size={28} strokeWidth={2} />
          </span>
          <div>
            <h2 className={styles.listingHeading}>Events</h2>
            <p className={styles.listingSubheading}>
              Discover business events, workshops, meetups and more.
            </p>
          </div>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.searchContainer}>
            <div className={styles.searchBox}>
              <Search
                size={18}
                strokeWidth={2}
                className={styles.searchIcon}
                aria-hidden="true"
              />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by title, location or topic..."
                value={searchQuery}
                onChange={handleSearchChange}
                aria-label="Search events"
              />
              {searchQuery && (
                <button
                  type="button"
                  className={styles.clearBtn}
                  onClick={clearSearch}
                  aria-label="Clear search query"
                >
                  <X size={15} strokeWidth={2.2} />
                </button>
              )}
            </div>
          </div>

          <div className={styles.filterRow}>
            <p className={styles.resultsCount} aria-live="polite">
              Showing <strong>{filteredEvents.length}</strong> event
              {filteredEvents.length === 1 ? "" : "s"}
            </p>
            <ul className={styles.filterBar} aria-label="Filter events by status">
              {filters.map((filter) => {
                const isActive = filter === activeStatus;
                return (
                  <li key={filter}>
                    <button
                      type="button"
                      className={
                        isActive
                          ? `${styles.filterBtn} ${styles.filterBtnActive}`
                          : styles.filterBtn
                      }
                      aria-pressed={isActive}
                      onClick={() => applyFilter(filter)}
                    >
                      <span>{filter}</span>
                      <span className={styles.filterBadge}>
                        {statusCounts[filter] ?? 0}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {visibleEvents.length > 0 ? (
          <div
            ref={gridRef}
            className={shared.upcomingGrid}
            style={{ scrollMarginTop: "90px" }}
          >
            {visibleEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className={styles.listingEmpty}>
            <div className={styles.emptyCalendar} aria-hidden="true">
              <CalendarDays size={82} strokeWidth={1.8} />
              <span className={styles.emptyRayOne} />
              <span className={styles.emptyRayTwo} />
              <span className={styles.emptyRayThree} />
            </div>
            <p className={styles.listingEmptyTitle}>No events match your criteria</p>
            <p className={styles.listingEmptyText}>
              We couldn&apos;t find any programs matching your current filter and
              search query. Try adjusting your search or view all events.
            </p>
            <div className={styles.emptyActions}>
              <button
                type="button"
                onClick={resetAllFilters}
                className={styles.viewAllBtn}
              >
                <Search size={18} strokeWidth={2} />
                View All Events
              </button>
              <button
                type="button"
                onClick={resetAllFilters}
                className={styles.resetBtn}
              >
                <RotateCcw size={16} strokeWidth={2.2} />
                Clear Filters
              </button>
            </div>
          </div>
        )}

        {totalPages > 1 && (
          <nav className={styles.pagination} aria-label="Event pages">
            <button
              type="button"
              className={styles.pageBtn}
              disabled={currentPage === 1}
              onClick={() => goToPage(currentPage - 1)}
            >
              <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  className={`${styles.pageBtn} ${styles.pageNum}${
                    pageNum === currentPage ? ` ${styles.pageNumActive}` : ""
                  }`}
                  aria-current={pageNum === currentPage ? "page" : undefined}
                  onClick={() => goToPage(pageNum)}
                >
                  {pageNum}
                </button>
              )
            )}
            <button
              type="button"
              className={styles.pageBtn}
              disabled={currentPage === totalPages}
              onClick={() => goToPage(currentPage + 1)}
            >
              Next
              <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}
