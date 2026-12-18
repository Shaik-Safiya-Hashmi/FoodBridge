
package com.foodbridge.backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.foodbridge.backend.dto.PickupCreateRequest;
import com.foodbridge.backend.dto.PickupResponse;
import com.foodbridge.backend.dto.PickupStatusUpdateRequest;
import com.foodbridge.backend.dto.PickupVerificationResponse;

import com.foodbridge.backend.entity.Donation;
import com.foodbridge.backend.entity.FoodRequest;
import com.foodbridge.backend.entity.FoodRequestStatus;
import com.foodbridge.backend.entity.Notification;
import com.foodbridge.backend.entity.Pickup;
import com.foodbridge.backend.entity.PickupStatus;
import com.foodbridge.backend.entity.Role;
import com.foodbridge.backend.entity.User;
import com.foodbridge.backend.entity.VolunteerAvailability;
import com.foodbridge.backend.repository.FoodRequestRepository;
import com.foodbridge.backend.repository.NotificationRepository;
import com.foodbridge.backend.repository.PickupRepository;
import com.foodbridge.backend.repository.UserRepository;

import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

@Service
public class PickupService {

    private final PickupRepository pickupRepository;
    private final FoodRequestRepository foodRequestRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public PickupService(
            PickupRepository pickupRepository,
            FoodRequestRepository foodRequestRepository,
            NotificationRepository notificationRepository,
            UserRepository userRepository) {

        this.pickupRepository = pickupRepository;
        this.foodRequestRepository = foodRequestRepository;
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    // Schedule a pickup - Donor only
    @Transactional
    public PickupResponse createPickup(
            PickupCreateRequest request, User donor) {

        if (donor.getRole() != Role.DONOR) {
            throw new RuntimeException("Only donors can schedule pickups");
        }

        FoodRequest foodRequest = foodRequestRepository
                .findById(request.getFoodRequestId())
                .orElseThrow(() ->
                        new RuntimeException("Food request not found"));

        if (foodRequest.getStatus() != FoodRequestStatus.APPROVED) {
            throw new RuntimeException("Only approved requests can be scheduled");
        }

        if (!foodRequest.getDonation().getDonor().getId()
                .equals(donor.getId())) {
            throw new RuntimeException("You can schedule only your own donations");
        }

        if (pickupRepository.existsByFoodRequestId(foodRequest.getId())) {
            throw new RuntimeException("Pickup already scheduled for this request");
        }

        if (request.getScheduledAt() == null ||
                !request.getScheduledAt().isAfter(LocalDateTime.now())) {
            throw new RuntimeException("Pickup time must be in the future");
        }

        Pickup pickup = new Pickup();
        pickup.setFoodRequest(foodRequest);
        pickup.setPickupAddress(
                foodRequest.getDonation().getPickupAddress());
        pickup.setScheduledAt(request.getScheduledAt());
        pickup.setStatus(PickupStatus.SCHEDULED);

        Pickup savedPickup = pickupRepository.save(pickup);

     // Find all volunteers who are AVAILABLE
     List<User> availableVolunteers =
             userRepository.findByRoleAndAvailability(
                     Role.VOLUNTEER_DRIVER,
                     VolunteerAvailability.AVAILABLE
             );

     // Notify every available volunteer
     for (User volunteer : availableVolunteers) {

         Notification notification = new Notification();

         notification.setUser(volunteer);

         notification.setMessage(
                 "New delivery available: "
                 + foodRequest.getDonation().getFoodName()
         );

         notification.setType("NEW_DELIVERY");

         notification.setRelatedEntityId(savedPickup.getId());

         notification.setRead(false);

         notificationRepository.save(notification);
     }

     return new PickupResponse(savedPickup);
    }

    // View available pickup tasks
    public List<PickupResponse> getAvailablePickups() {

        return pickupRepository.findByStatus(PickupStatus.SCHEDULED)
                .stream()
                .map(PickupResponse::new)
                .toList();
    }

    @Transactional
    public PickupResponse assignVolunteer(Long pickupId, User volunteer) {

        if (volunteer.getRole() != Role.VOLUNTEER_DRIVER) {
            throw new RuntimeException("Only volunteers can accept pickups");
        }

        // Lock pickup row until transaction completes
        Pickup pickup = pickupRepository.findByIdForUpdate(pickupId)
                .orElseThrow(() -> new RuntimeException("Pickup not found"));

        if (volunteer.getAvailability() != VolunteerAvailability.AVAILABLE) {
            throw new RuntimeException("You must be AVAILABLE to accept pickups");
        }

        if (pickup.getStatus() != PickupStatus.SCHEDULED ||
                pickup.getVolunteer() != null) {
            throw new RuntimeException("Pickup is already assigned or unavailable");
        }

        pickup.setVolunteer(volunteer);
        pickup.setStatus(PickupStatus.ASSIGNED);

        Pickup savedPickup = pickupRepository.save(pickup);

        Notification notification = new Notification();
        notification.setUser(volunteer);
        notification.setMessage(
                "You have been assigned pickup for "
                + pickup.getFoodRequest().getDonation().getFoodName());
        notification.setType("PICKUP_ASSIGNED");
        notification.setRelatedEntityId(savedPickup.getId());
        notification.setRead(false);

        notificationRepository.save(notification);

        return new PickupResponse(savedPickup);
    }
    
 // View my pickups based on logged-in user's role
    public List<PickupResponse> getMyPickups(User currentUser) {

        List<Pickup> pickups;

        switch (currentUser.getRole()) {

            case DONOR:
                pickups = pickupRepository
                        .findByFoodRequest_Donation_Donor(currentUser);
                break;

            case VOLUNTEER_DRIVER:
                pickups = pickupRepository
                        .findByVolunteer(currentUser);
                break;

            case RECIPIENT_ORGANIZATION:
                pickups = pickupRepository
                        .findByFoodRequest_Requester(currentUser);
                break;

            default:
                throw new RuntimeException(
                        "You are not authorized to view pickups");
        }

        return pickups.stream()
                .map(PickupResponse::new)
                .toList();
    }

    // Update pickup status - Assigned volunteer only
    @Transactional
    public PickupResponse updatePickupStatus(
            Long pickupId,
            PickupStatusUpdateRequest request,
            User volunteer) {

        if (volunteer.getRole() != Role.VOLUNTEER_DRIVER) {
            throw new RuntimeException("Only volunteers can update pickup status");
        }

        Pickup pickup = pickupRepository.findById(pickupId)
                .orElseThrow(() ->
                        new RuntimeException("Pickup not found"));

        if (pickup.getVolunteer() == null ||
                !pickup.getVolunteer().getId().equals(volunteer.getId())) {
            throw new RuntimeException("This pickup is not assigned to you");
        }

        PickupStatus newStatus = request.getStatus();

        if (newStatus == PickupStatus.PICKED_UP) {

            if (pickup.getStatus() != PickupStatus.ASSIGNED) {
                throw new RuntimeException("Pickup must be assigned before collection");
            }

            pickup.setPickedUpAt(LocalDateTime.now());

        } else if (newStatus == PickupStatus.DELIVERED) {

            if (pickup.getStatus() != PickupStatus.PICKED_UP) {
                throw new RuntimeException("Food must be picked up before delivery");
            }

            pickup.setDeliveredAt(LocalDateTime.now());

        } else {
            throw new RuntimeException("Invalid volunteer status update");
        }

        pickup.setStatus(newStatus);

        return new PickupResponse(pickupRepository.save(pickup));
    }

    // View pickup details - Related users only
    public PickupResponse getPickupById(Long pickupId, User currentUser) {

        Pickup pickup = pickupRepository.findById(pickupId)
                .orElseThrow(() ->
                        new RuntimeException("Pickup not found"));

        FoodRequest foodRequest = pickup.getFoodRequest();
        Donation donation = foodRequest.getDonation();

        boolean isDonor = donation.getDonor().getId()
                .equals(currentUser.getId());

        boolean isRequester = foodRequest.getRequester().getId()
                .equals(currentUser.getId());

        boolean isVolunteer = pickup.getVolunteer() != null &&
                pickup.getVolunteer().getId().equals(currentUser.getId());

        if (!isDonor && !isRequester && !isVolunteer) {
            throw new RuntimeException("You are not authorized to view this pickup");
        }

        return new PickupResponse(pickup);
    }

    // Donor confirms collection/delivery
    @Transactional
    public PickupVerificationResponse verifyByDonor(
            Long pickupId, User donor) {

        if (donor.getRole() != Role.DONOR) {
            throw new RuntimeException("Only donors can verify pickups");
        }

        Pickup pickup = pickupRepository.findById(pickupId)
                .orElseThrow(() ->
                        new RuntimeException("Pickup not found"));

        if (!pickup.getFoodRequest().getDonation().getDonor()
                .getId().equals(donor.getId())) {
            throw new RuntimeException("You can verify only your own donation");
        }

        if (pickup.getStatus() != PickupStatus.DELIVERED) {
            throw new RuntimeException("Pickup must be delivered before verification");
        }

        if (pickup.isDonorVerified()) {
            throw new RuntimeException("Donor has already verified this pickup");
        }

        pickup.setDonorVerified(true);
        pickup.setDonorVerifiedAt(LocalDateTime.now());

        return new PickupVerificationResponse(
                pickupRepository.save(pickup));
    }

    // Organization confirms collection/delivery
    @Transactional
    public PickupVerificationResponse verifyByRecipient(
            Long pickupId, User recipient) {

        if (recipient.getRole() != Role.RECIPIENT_ORGANIZATION) {
            throw new RuntimeException("Only recipient organizations can verify pickups");
        }

        Pickup pickup = pickupRepository.findById(pickupId)
                .orElseThrow(() ->
                        new RuntimeException("Pickup not found"));

        if (!pickup.getFoodRequest().getRequester()
                .getId().equals(recipient.getId())) {
            throw new RuntimeException("You can verify only your own food request");
        }

        if (pickup.getStatus() != PickupStatus.DELIVERED) {
            throw new RuntimeException("Pickup must be delivered before verification");
        }

        if (pickup.isRecipientVerified()) {
            throw new RuntimeException("Organization has already verified this pickup");
        }

        pickup.setRecipientVerified(true);
        pickup.setRecipientVerifiedAt(LocalDateTime.now());

        return new PickupVerificationResponse(
                pickupRepository.save(pickup));
    }

    // View verification details - Related users only
    public PickupVerificationResponse getVerificationDetails(
            Long pickupId, User currentUser) {

        Pickup pickup = pickupRepository.findById(pickupId)
                .orElseThrow(() ->
                        new RuntimeException("Pickup not found"));

        FoodRequest foodRequest = pickup.getFoodRequest();
        Donation donation = foodRequest.getDonation();

        boolean isDonor = donation.getDonor().getId()
                .equals(currentUser.getId());

        boolean isRequester = foodRequest.getRequester().getId()
                .equals(currentUser.getId());

        boolean isVolunteer = pickup.getVolunteer() != null &&
                pickup.getVolunteer().getId().equals(currentUser.getId());

        if (!isDonor && !isRequester && !isVolunteer) {
            throw new RuntimeException("You are not authorized to view verification details");
        }

        return new PickupVerificationResponse(pickup);
    }

@Transactional
public String uploadDeliveryProof(Long pickupId, MultipartFile file, User volunteer)
        throws IOException {

    if (volunteer.getRole() != Role.VOLUNTEER_DRIVER) {
        throw new RuntimeException("Only volunteers can upload proof");
    }

    Pickup pickup = pickupRepository.findById(pickupId)
            .orElseThrow(() -> new RuntimeException("Pickup not found"));

    if (pickup.getVolunteer() == null ||
            !pickup.getVolunteer().getId().equals(volunteer.getId())) {
        throw new RuntimeException("This pickup is not assigned to you");
    }

    if (pickup.getStatus() != PickupStatus.DELIVERED) {
        throw new RuntimeException("Proof can be uploaded only after delivery");
    }

    if (file == null || file.isEmpty()) {
        throw new RuntimeException("Please select an image");
    }

    if (file.getSize() > 5 * 1024 * 1024) {
        throw new RuntimeException("Image size must not exceed 5 MB");
    }

    String contentType = file.getContentType();

    if (contentType == null ||
            !(contentType.equals("image/jpeg") ||
              contentType.equals("image/png") ||
              contentType.equals("image/webp"))) {
        throw new RuntimeException("Only JPG, PNG and WebP images are allowed");
    }

    pickup.setProofData(file.getBytes());
    pickup.setProofFileName(file.getOriginalFilename());
    pickup.setProofContentType(contentType);

    pickupRepository.save(pickup);

    return "Delivery proof uploaded successfully";
}

public Pickup getDeliveryProof(Long pickupId, User currentUser) {

    Pickup pickup = pickupRepository.findById(pickupId)
            .orElseThrow(() -> new RuntimeException("Pickup not found"));

    boolean isDonor = pickup.getFoodRequest().getDonation()
            .getDonor().getId().equals(currentUser.getId());

    boolean isRequester = pickup.getFoodRequest().getRequester()
            .getId().equals(currentUser.getId());

    boolean isVolunteer = pickup.getVolunteer() != null &&
            pickup.getVolunteer().getId().equals(currentUser.getId());

    if (!isDonor && !isRequester && !isVolunteer) {
        throw new RuntimeException("You are not authorized to view this proof");
    }

    if (pickup.getProofData() == null) {
        throw new RuntimeException("Delivery proof not uploaded yet");
    }

    return pickup;
}

}
