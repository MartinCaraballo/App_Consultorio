package com.example.backend.services;

import com.example.backend.models.*;
import com.example.backend.repositories.PasswordResetTokenRepository;
import com.example.backend.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.temporal.TemporalAdjusters;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PriceService priceService;
    private final UserReserveService userReserveService;

    public Optional<User> findById(String email) {
        return userRepository.findById(email);
    }

    public List<User> findAllRegularUsers() { return userRepository.findAllRegularUsers(); }

    public List<User> findNotAuthorized() {
        return userRepository.findNotAuthorizedUsers();
    }

    public void saveOrUpdate(User user) {
        userRepository.save(user);
    }

    public void delete(User user) {
        userRepository.delete(user);
    }

    public void createPasswordResetTokenForUser(PasswordResetToken passwordResetToken) {
        passwordResetTokenRepository.save(passwordResetToken);
    }

    /**
     * Cost of a set of reserves using the tiered prices stored in the DB (ordered by hours asc):
     * the first prices[0].hours hours cost prices[0].pricePerHour each, the next prices[1].hours
     * hours cost prices[1].pricePerHour each, and so on. Hours beyond the last tier are charged
     * at the last tier's price.
     */
    public int getReserveCost(List<UserReserve> userReserveList) {
        return getCostForHours(userReserveList.size());
    }

    public int getCostForHours(int totalHours) {
        List<Price> prices = priceService.getAllPricesOrderedAscByHours();
        if (prices.isEmpty() || totalHours <= 0) return 0;

        int remaining = totalHours;
        int totalCost = 0;

        for (int i = 0; i < prices.size() && remaining > 0; i++) {
            Price price = prices.get(i);
            boolean isLastTier = i == prices.size() - 1;
            int hoursInTier = isLastTier ? remaining : Math.min(remaining, price.getHours());
            totalCost += hoursInTier * price.getPricePerHour();
            remaining -= hoursInTier;
        }

        return totalCost;
    }

    /**
     * Cost between two dates (inclusive), applying the tiers independently to each Monday-Sunday
     * week, clipped to the range, so no day is counted twice.
     */
    public int getCostByWeeks(LocalDate startDate, LocalDate endDate, String userEmail) {
        int totalCost = 0;
        LocalDate weekStart = startDate;
        while (!weekStart.isAfter(endDate)) {
            LocalDate weekEnd = weekStart.with(TemporalAdjusters.nextOrSame(java.time.DayOfWeek.SUNDAY));
            if (weekEnd.isAfter(endDate)) weekEnd = endDate;
            totalCost += getReserveCost(userReserveService.findAllReserveBetweenDates(weekStart, weekEnd, userEmail));
            weekStart = weekEnd.plusDays(1);
        }
        return totalCost;
    }
}
